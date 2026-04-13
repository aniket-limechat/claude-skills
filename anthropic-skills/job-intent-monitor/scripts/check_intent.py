#!/usr/bin/env python3
"""
Job Intent + Performance Monitor — Exa signal checker + XLSX generator

Produces two dimensions of scoring:
  - Intent Score      : signals that a person is actively looking to leave
  - Performance Score : signals that a person is a strong sales performer worth headhunting

Usage:
  python check_intent.py --people /tmp/people.json --exa-key KEY --output /tmp/output.xlsx
"""

import argparse
import json
import time
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor, as_completed

try:
    from exa_py import Exa
except ImportError:
    raise SystemExit("Missing dependency. Run: pip install exa-py openpyxl --break-system-packages")

try:
    import openpyxl
    from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
except ImportError:
    raise SystemExit("Missing dependency. Run: pip install openpyxl --break-system-packages")


# ─── Intent scoring weights ───────────────────────────────────────────────────
SCORE_OPEN_TO_WORK  = 40
SCORE_JOB_POST      = 30
SCORE_LAYOFF_NEWS   = 20
SCORE_FRESH_PROFILE = 10

# ─── Performance scoring weights (sales function) ─────────────────────────────
PERF_AWARD_RECOGNITION  = 35  # President's Club, top performer, quota attainment
PERF_THOUGHT_LEADERSHIP = 25  # Sales articles, podcast appearances, conference talks
PERF_SENIOR_TITLE       = 20  # Director / VP / Head of / Country Manager
PERF_COMPANY_PEDIGREE   = 15  # Background at a recognised SaaS / enterprise tech brand
PERF_TENURE_PROMOTION   =  5  # Multiple titles at same company = internal growth signal

CUTOFF_DATE_90D  = "2025-12-21"   # ~90 days before March 2026
CUTOFF_DATE_180D = "2025-09-23"   # ~180 days before March 2026

# ─── Company pedigree list (sales-relevant SaaS / enterprise tech) ────────────
HIGH_PEDIGREE_COMPANIES = {
    # CRM / Sales automation
    "salesforce", "hubspot", "zoho", "leadsquared", "freshsales", "pipedrive",
    "outreach", "salesloft", "apollo", "zoominfo", "gong", "chorus",
    # Martech / Customer engagement
    "moengage", "clevertap", "webengage", "braze", "iterable", "klaviyo",
    "insider", "netcore", "pushwoosh",
    # WhatsApp / Messaging platforms (direct LimeChat competitors / peers)
    "gupshup", "kaleyra", "twilio", "infobip", "bird", "messagebird",
    "wati", "respond.io", "interakt", "yellow.ai", "haptik",
    # CX / Support platforms
    "zendesk", "freshdesk", "intercom", "drift", "kustomer", "servicenow",
    "sprinklr", "khoros",
    # Enterprise tech (strong sales org signal)
    "microsoft", "google", "amazon", "oracle", "sap", "adobe",
    # Indian enterprise / fintech
    "razorpay", "paytm", "phonepe", "juspay", "cashfree",
    "exotel", "knowlarity", "ozonetel",
}

SENIOR_TITLE_KEYWORDS = [
    "vp ", "vice president", "director", "head of", "chief", "cxo", "cro",
    "country manager", "regional manager", "national manager", "gm",
    "general manager", "business head", "avp", "associate vice president",
    "svp", "senior vice president", "senior director", "associate director",
    "sales head", "revenue head", "growth head",
]


# ─── Intent signal checks ─────────────────────────────────────────────────────

def check_open_to_work(exa: Exa, first_name: str, company: str) -> tuple[bool, str]:
    query = f'"{first_name}" "{company}" site:linkedin.com "open to work"'
    try:
        results = exa.search(query, num_results=3, contents=False)
        if results.results:
            return True, results.results[0].url or ""
        return False, ""
    except Exception as e:
        print(f"  [WARN] open_to_work check failed for {first_name}: {e}")
        return False, ""


def check_job_seeking_posts(exa: Exa, first_name: str, company: str) -> tuple[bool, str]:
    query = (
        f'"{first_name}" "{company}" '
        f'("looking for" OR "open to opportunities" OR "exploring roles" OR '
        f'"new opportunity" OR "actively looking" OR "seeking opportunities")'
    )
    try:
        results = exa.search(
            query, num_results=3, contents=False,
            start_published_date=CUTOFF_DATE_90D
        )
        if results.results:
            titles = [r.title or r.url or "" for r in results.results[:2]]
            return True, " | ".join(titles)
        return False, ""
    except Exception as e:
        print(f"  [WARN] job_seeking check failed for {first_name}: {e}")
        return False, ""


def check_company_layoffs(exa: Exa, company: str) -> bool:
    query = (
        f'"{company}" (layoffs OR "job cuts" OR restructuring OR '
        f'"workforce reduction" OR "letting go" OR downsizing)'
    )
    try:
        results = exa.search(
            query, num_results=3, contents=False,
            start_published_date=CUTOFF_DATE_180D
        )
        return len(results.results) > 0
    except Exception as e:
        print(f"  [WARN] layoff check failed for {company}: {e}")
        return False


# ─── Performance signal checks (sales-specific) ───────────────────────────────

def check_sales_awards(exa: Exa, first_name: str, company: str) -> tuple[bool, str]:
    """Search for sales performance recognition: President's Club, top performer, quota attainment."""
    query = (
        f'"{first_name}" "{company}" '
        f'("president\'s club" OR "presidents club" OR "top performer" OR '
        f'"quota attainment" OR "exceeded quota" OR "top seller" OR '
        f'"sales award" OR "best performer" OR "top achiever" OR "highest revenue" OR '
        f'"club trip" OR "#1 seller" OR "ranked first")'
    )
    try:
        results = exa.search(query, num_results=3, contents=False)
        if results.results:
            snippets = [r.title or r.url or "" for r in results.results[:2]]
            return True, " | ".join(snippets)
        return False, ""
    except Exception as e:
        print(f"  [WARN] sales_awards check failed for {first_name}: {e}")
        return False, ""


def check_thought_leadership(exa: Exa, first_name: str, company: str) -> tuple[bool, str]:
    """Search for sales thought leadership: articles, podcasts, conference panels."""
    query = (
        f'"{first_name}" "{company}" '
        f'(sales OR revenue OR enterprise OR "B2B") '
        f'("podcast" OR "speaker" OR "article" OR "keynote" OR "panel" OR '
        f'"webinar" OR "published" OR "guest" OR "interview" OR "insights")'
    )
    try:
        results = exa.search(query, num_results=3, contents=False)
        if results.results:
            snippets = [r.title or r.url or "" for r in results.results[:2]]
            return True, " | ".join(snippets)
        return False, ""
    except Exception as e:
        print(f"  [WARN] thought_leadership check failed for {first_name}: {e}")
        return False, ""


def is_recently_refreshed(last_refreshed_at: str | None, days: int = 7) -> bool:
    if not last_refreshed_at:
        return False
    try:
        refreshed = datetime.fromisoformat(last_refreshed_at.replace("Z", "+00:00"))
        age_days = (datetime.now(timezone.utc) - refreshed).days
        return age_days <= days
    except Exception:
        return False


# ─── Apollo-data performance signals ──────────────────────────────────────────

def score_title_seniority(title: str) -> bool:
    title_lower = title.lower()
    return any(kw in title_lower for kw in SENIOR_TITLE_KEYWORDS)


def score_company_pedigree(employment_history: list) -> bool:
    for role in employment_history or []:
        org = (role.get("organization_name") or "").lower()
        if any(known in org for known in HIGH_PEDIGREE_COMPANIES):
            return True
    return False


def score_tenure_promotions(employment_history: list, current_company: str) -> bool:
    company_roles = [
        r for r in (employment_history or [])
        if current_company.lower() in (r.get("organization_name") or "").lower()
    ]
    return len(company_roles) >= 2


# ─── Main per-person pipeline ──────────────────────────────────────────────────

def check_person_signals(exa: Exa, person: dict) -> dict:
    """Run all Exa checks for a single person. Designed for thread-pool use."""
    first_name = person["first_name"]
    company    = person["company"]
    print(f"  Checking: {first_name} @ {company} ({person['title']})")

    otw, otw_url        = check_open_to_work(exa, first_name, company)
    time.sleep(0.2)
    jp, jp_detail       = check_job_seeking_posts(exa, first_name, company)
    time.sleep(0.2)
    award, award_detail = check_sales_awards(exa, first_name, company)
    time.sleep(0.2)
    tl, tl_detail       = check_thought_leadership(exa, first_name, company)
    time.sleep(0.2)

    person.update({
        "open_to_work_hit":          otw,
        "open_to_work_url":          otw_url,
        "job_post_hit":              jp,
        "job_post_detail":           jp_detail,
        "award_hit":                 award,
        "award_detail":              award_detail,
        "thought_leadership_hit":    tl,
        "thought_leadership_detail": tl_detail,
    })
    return person


def score_person(person: dict, layoff_map: dict[str, bool]) -> dict:
    """Compute intent_score, performance_score, and composite_score."""

    # ── Intent score ──────────────────────────────────────────────────────────
    intent = 0
    intent_signals = []

    if person.get("open_to_work_hit"):
        intent += SCORE_OPEN_TO_WORK
        intent_signals.append("Open to Work")
    if person.get("job_post_hit"):
        intent += SCORE_JOB_POST
        intent_signals.append("Job-seeking post")
    if layoff_map.get(person["company"], False):
        intent += SCORE_LAYOFF_NEWS
        intent_signals.append("Company layoff news")
    if is_recently_refreshed(person.get("last_refreshed_at")):
        intent += SCORE_FRESH_PROFILE
        intent_signals.append("Profile recently updated")

    person["intent_score"]   = intent
    person["intent_signals"] = ", ".join(intent_signals) if intent_signals else "None"

    # ── Performance score ─────────────────────────────────────────────────────
    perf = 0
    perf_signals = []

    if person.get("award_hit"):
        perf += PERF_AWARD_RECOGNITION
        perf_signals.append("Sales award / recognition")
    if person.get("thought_leadership_hit"):
        perf += PERF_THOUGHT_LEADERSHIP
        perf_signals.append("Thought leadership")
    if score_title_seniority(person.get("title", "")):
        perf += PERF_SENIOR_TITLE
        perf_signals.append("Senior title")
    if score_company_pedigree(person.get("employment_history", [])):
        perf += PERF_COMPANY_PEDIGREE
        perf_signals.append("High-pedigree company background")
    if score_tenure_promotions(person.get("employment_history", []), person["company"]):
        perf += PERF_TENURE_PROMOTION
        perf_signals.append("Internal promotions")

    person["performance_score"]   = min(perf, 100)
    person["performance_signals"] = ", ".join(perf_signals) if perf_signals else "None"

    # ── Composite: intent + performance ───────────────────────────────────────
    person["composite_score"] = intent + person["performance_score"]

    return person


# ─── XLSX output ──────────────────────────────────────────────────────────────

HEADERS = [
    "Rank", "Name", "Title", "Company", "Location",
    "Intent Score", "Perf Score", "Composite",
    "Intent Signals", "Performance Signals",
    "Award Evidence", "Thought Leadership", "OTW URL",
]
COL_WIDTHS = [6, 22, 35, 18, 12, 13, 11, 11, 35, 35, 45, 50, 40]


def _build_row(p: dict, rank: int) -> list:
    return [
        rank,
        (p.get("first_name", "") + " " + p.get("last_name_hint", "")).replace("*", "").strip(),
        p.get("title", ""),
        p.get("company", ""),
        p.get("location", ""),
        p.get("intent_score", 0),
        p.get("performance_score", 0),
        p.get("composite_score", 0),
        p.get("intent_signals", ""),
        p.get("performance_signals", ""),
        p.get("award_detail", ""),
        p.get("thought_leadership_detail", ""),
        p.get("open_to_work_url", ""),
    ]


def _apply_sheet_style(ws, people: list, sort_key: str,
                       header_fill, header_font, header_align, border,
                       gold_fill, green_fill, amber_fill):
    ws.append(HEADERS)
    for col_idx in range(1, len(HEADERS) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill      = header_fill
        cell.font      = header_font
        cell.alignment = header_align
        cell.border    = border

    for rank, p in enumerate(sorted(people, key=lambda x: x.get(sort_key, 0), reverse=True), 1):
        ws.append(_build_row(p, rank))
        row_idx = ws.max_row
        intent  = p.get("intent_score", 0)
        perf    = p.get("performance_score", 0)

        if intent >= 50 and perf >= 40:
            fill = gold_fill
        elif perf >= 40:
            fill = green_fill
        elif intent >= 50:
            fill = amber_fill
        else:
            fill = None

        for col_idx in range(1, len(HEADERS) + 1):
            cell = ws.cell(row=row_idx, column=col_idx)
            cell.border    = border
            cell.alignment = Alignment(vertical="center", wrap_text=True)
            if fill:
                cell.fill = fill

    for i, w in enumerate(COL_WIDTHS, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "A2"


def write_xlsx(people: list[dict], output_path: str):
    wb = openpyxl.Workbook()

    AMBER_FILL   = PatternFill("solid", fgColor="FFF3CD")
    GREEN_FILL   = PatternFill("solid", fgColor="C6EFCE")
    GOLD_FILL    = PatternFill("solid", fgColor="FFE699")
    HEADER_FILL  = PatternFill("solid", fgColor="1F4E79")
    HEADER_FONT  = Font(color="FFFFFF", bold=True, size=11)
    HEADER_ALIGN = Alignment(horizontal="center", vertical="center", wrap_text=True)
    thin         = Side(style="thin", color="CCCCCC")
    border       = Border(left=thin, right=thin, top=thin, bottom=thin)

    style_args = (HEADER_FILL, HEADER_FONT, HEADER_ALIGN, border,
                  GOLD_FILL, GREEN_FILL, AMBER_FILL)

    # Sheet 1: Best Bets — composite score (start here)
    ws1 = wb.active
    ws1.title = "Best Bets"
    _apply_sheet_style(ws1, people, "composite_score", *style_args)

    # Sheet 2: High Performers — performance score (proactive headhunting)
    ws2 = wb.create_sheet("High Performers")
    _apply_sheet_style(ws2, people, "performance_score", *style_args)

    # Sheet 3: Intent Signals — intent score (actively looking right now)
    ws3 = wb.create_sheet("Intent Signals")
    _apply_sheet_style(ws3, people, "intent_score", *style_args)

    # Sheet 4: Summary
    ws4 = wb.create_sheet("Summary")
    ws4.column_dimensions["A"].width = 55
    ws4.column_dimensions["B"].width = 10

    total    = len(people)
    gold_ct  = sum(1 for p in people if p.get("intent_score", 0) >= 50 and p.get("performance_score", 0) >= 40)
    green_ct = sum(1 for p in people if p.get("performance_score", 0) >= 40)
    amber_ct = sum(1 for p in people if p.get("intent_score", 0) >= 50)

    rows = [
        ["Job Intent + Performance Monitor", ""],
        [f"Run date: {datetime.now().strftime('%Y-%m-%d %H:%M')}", ""],
        ["", ""],
        ["Metric", "Count"],
        ["Total people scanned", total],
        ["🥇  Gold  — Strong performer + actively looking (hottest targets)", gold_ct],
        ["🟢  Green — Strong performer, not visibly looking (headhunt proactively)", green_ct],
        ["🟡  Amber — Clear intent signal, performance unclear", amber_ct],
        ["", ""],
        ["Colour key", ""],
        ["Gold  = intent ≥ 50  AND  performance ≥ 40", ""],
        ["Green = performance ≥ 40  (any intent level)", ""],
        ["Amber = intent ≥ 50  (any performance level)", ""],
        ["", ""],
        ["Sheet guide", ""],
        ["Best Bets       → composite score — start here", ""],
        ["High Performers → performance score — for proactive headhunting", ""],
        ["Intent Signals  → intent score — who is actively looking right now", ""],
    ]
    for r in rows:
        ws4.append(r)

    ws4["A1"].font = Font(bold=True, size=14)
    ws4["A4"].font = ws4["B4"].font = Font(bold=True)

    wb.save(output_path)
    print(f"\n✅  Saved: {output_path}")


# ─── Entry point ──────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Job Intent + Performance Monitor")
    parser.add_argument("--people",  required=True, help="Path to JSON file with people list")
    parser.add_argument("--exa-key", required=True, help="Exa API key")
    parser.add_argument("--output",  required=True, help="Output .xlsx path")
    parser.add_argument("--threads", type=int, default=3, help="Concurrent Exa threads (default 3)")
    args = parser.parse_args()

    with open(args.people) as f:
        people = json.load(f)

    exa = Exa(api_key=args.exa_key)

    # Company-level layoff check (one call per company)
    companies = list({p["company"] for p in people})
    print(f"\n🔍  Checking layoff news for {len(companies)} companies...")
    layoff_map = {}
    for co in companies:
        layoff_map[co] = check_company_layoffs(exa, co)
        print(f"  {co}: {'⚠️  layoff news found' if layoff_map[co] else '✅ clean'}")
        time.sleep(0.3)

    # Per-person Exa checks (threaded)
    print(f"\n🔍  Checking {len(people)} people for intent + performance signals...")
    enriched = []
    with ThreadPoolExecutor(max_workers=args.threads) as executor:
        futures = {executor.submit(check_person_signals, exa, p): p for p in people}
        for future in as_completed(futures):
            try:
                enriched.append(future.result())
            except Exception as e:
                p = futures[future]
                print(f"  [ERROR] {p.get('first_name')} @ {p.get('company')}: {e}")
                enriched.append(p)

    # Score everyone
    scored = [score_person(p, layoff_map) for p in enriched]

    # Console summary
    gold      = [p for p in scored if p.get("intent_score", 0) >= 50 and p.get("performance_score", 0) >= 40]
    high_perf = [p for p in scored if p.get("performance_score", 0) >= 40]
    hot       = [p for p in scored if p.get("intent_score", 0) >= 50]

    print(f"\n📊  {len(gold)} gold  |  {len(high_perf)} high performers  |  {len(hot)} hot intent")

    if gold:
        print("\n🥇  Gold targets (strong performer + actively looking):")
        for p in sorted(gold, key=lambda x: x["composite_score"], reverse=True)[:5]:
            print(f"   composite={p['composite_score']:3d}  {p['first_name']} {p.get('last_name_hint','')}  "
                  f"| {p['title']} @ {p['company']}")
    elif high_perf:
        print("\n🟢  Top performers (no strong intent signal — headhunt proactively):")
        for p in sorted(high_perf, key=lambda x: x["performance_score"], reverse=True)[:5]:
            print(f"   perf={p['performance_score']:3d}  {p['first_name']} {p.get('last_name_hint','')}  "
                  f"| {p['title']} @ {p['company']}  | {p['performance_signals']}")

    write_xlsx(scored, args.output)


if __name__ == "__main__":
    main()
