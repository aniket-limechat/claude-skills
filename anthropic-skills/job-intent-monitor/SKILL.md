---
name: job-intent-monitor
description: "Find people at target companies who are actively looking for a new job OR who are strong sales performers worth headhunting. Use this skill EVERY TIME Aniket asks to find job-seekers, headhunt top performers, monitor attrition signals, or says things like \"who's looking for a job at X\", \"find people open to work\", \"run job intent check\", \"who might be leaving [company]\", \"build a recruiting pipeline\", \"find passive candidates\", \"find top sales performers at X\", \"who are the best salespeople at X\", \"I want to headhunt from [company]\", or provides a list of companies and asks who's worth targeting. Also trigger for talent monitoring, attrition signals, or spotting people likely to churn from competitors. Combines Apollo (employee discovery + employment history) and Exa (live intent + performance signals) to produce a ranked XLSX with three views — Best Bets, High Performers, and Intent Signals."
---

# Job Intent + Performance Monitor

Identify employees at target companies who are either (a) showing signals of actively looking for a new job, or (b) strong sales performers worth proactively headhunting — regardless of whether they're currently looking.

Combines Apollo for structured employee discovery (with employment history) and Exa for live signals.

## Inputs

Collect from the user before starting:
- **Companies**: List of target company names (e.g. MoEngage, CleverTap)
- **Location**: City or region to filter by (e.g. Mumbai, Bangalore, Delhi NCR)
- **Role / Function**: Defaults to **Enterprise Sales** titles. Override if the user specifies something else.
  - Enterprise Sales (default) → `["Account Executive", "Senior Account Executive", "Sales Manager", "Director of Sales", "Sales Director", "VP Sales", "Head of Sales", "Strategic Account Manager", "Key Account Manager", "Regional Sales Manager", "Enterprise Sales Manager", "Business Development Manager", "Business Development Executive", "Country Manager", "Revenue Manager"]`
  - Customer Success → `["Customer Success Manager", "Senior CSM", "Director of Customer Success", "VP Customer Success"]`
  - Marketing → `["Marketing Manager", "Product Marketing Manager", "Director of Marketing", "VP Marketing"]`
- **Exa API Key**: Read from `config.json` in this skill directory

## Execution Flow

### Step 1: Load Exa API key

Read from this skill's `config.json`:

```json
{"exa_api_key": "YOUR_KEY_HERE"}
```

### Step 2: Get employees via Apollo MCP

For each target company, call `apollo_mixed_people_api_search` with:

```
q_keywords: "<Company Name>"
person_locations: ["<City>", "<City>, <State>", "<City> Metropolitan Region"]
person_titles: [<role titles>]
per_page: 25
page: 1
```

For each person, record: `first_name`, `last_name` (may be obfuscated), `title`, `organization.name`, `employment_history` (array of past roles — critical for performance scoring).

> **Note**: Apollo obfuscates last names in search results (e.g. "Pa***l"). Expected behaviour — first name + title + company is sufficient for Exa checks.

### Step 3: Run intent + performance signal check via Exa

Install dependencies:

```bash
pip install exa-py openpyxl --break-system-packages -q
```

Build the `people_input.json` array, including `employment_history` from Apollo:

```json
[
  {
    "first_name": "Namita",
    "last_name_hint": "Pa***l",
    "title": "Director of Sales",
    "company": "MoEngage",
    "location": "Bangalore",
    "last_refreshed_at": "2026-03-20T10:00:00Z",
    "employment_history": [
      {"organization_name": "MoEngage", "title": "Senior Account Executive"},
      {"organization_name": "MoEngage", "title": "Director of Sales"},
      {"organization_name": "Freshworks", "title": "Account Executive"}
    ]
  }
]
```

Then run the script:

```bash
python /path/to/skill/scripts/check_intent.py \
  --people /tmp/people_input.json \
  --exa-key "YOUR_EXA_KEY" \
  --output /sessions/.../mnt/outputs/talent_monitor_YYYYMMDD.xlsx
```

### Step 4: Scoring logic

The script scores each person on **two independent dimensions**:

#### Intent Score (0–100) — is this person looking to leave?

| Signal | Points | How detected |
|---|---|---|
| LinkedIn "Open to Work" badge | +40 | Exa: `"[Name]" "[Company]" site:linkedin.com "open to work"` |
| Job-seeking post (last 90 days) | +30 | Exa: name + company + "looking for" / "open to opportunities" etc. |
| Company layoff / restructuring news | +20 | Exa: company name + layoff keywords (last 180 days) |
| Apollo profile refreshed within 7 days | +10 | `last_refreshed_at` timestamp |

#### Performance Score (0–100) — is this person a strong sales performer?

| Signal | Points | How detected |
|---|---|---|
| Sales award or recognition | +35 | Exa: name + "President's Club" / "top performer" / "quota attainment" etc. |
| Thought leadership (articles, podcasts, talks) | +25 | Exa: name + company + sales/B2B + speaker/podcast/article etc. |
| Senior title (Director / VP / Head of / CRO etc.) | +20 | Apollo title field |
| High-pedigree company background | +15 | Apollo employment_history — check against curated list of SaaS/enterprise brands |
| Internal promotions at current company | +5 | Apollo employment_history — 2+ titles at same org |

#### Composite Score = Intent + Performance

Used as the primary sort in the "Best Bets" sheet.

### Step 5: Output

The script generates a `.xlsx` with **four sheets**:

| Sheet | Sorted by | What it's for |
|---|---|---|
| **Best Bets** | Composite score | Primary view — start here |
| **High Performers** | Performance score | Proactive headhunting — strong performers, may not be looking |
| **Intent Signals** | Intent score | Who is actively looking right now |
| **Summary** | — | Counts, colour key, sheet guide |

**Colour coding (consistent across all sheets):**

| Colour | Condition | Action |
|---|---|---|
| Gold | Intent >= 50 AND Performance >= 40 | Hottest targets — reach out immediately |
| Green | Performance >= 40 (any intent) | Strong performer — headhunt proactively |
| Amber | Intent >= 50 (any performance) | Actively looking — worth a conversation |
| White | Below thresholds | Low priority |

**Columns:** Rank | Name | Title | Company | Location | Intent Score | Perf Score | Composite | Intent Signals | Performance Signals | Award Evidence | Thought Leadership | OTW URL

Present the user with:
1. Link to the XLSX
2. Summary: total scanned, gold count, green count, amber count, top 3 by name + scores

## Re-running for new companies

Fully parameterised — just update the company list and location. Exa key is stored in `config.json`.
