---
name: apollo-prospect-research
description: >
  Apollo-powered prospect research skill for LimeChat. Use this skill whenever Aniket provides
  a list of target companies and wants to find the most relevant decision-makers to reach out to.
  Trigger when he says "find prospects at these companies", "research these accounts",
  "who should I talk to at [companies]", "build a prospect list", "find the right people at
  these accounts", "run prospect research on this list", or uploads/mentions a sheet of company
  names and wants contacts identified. Also trigger when he pastes a list of company names
  directly in the chat and asks who to target. This skill searches Apollo for senior
  marketing/CX/digital leaders, scores them for LimeChat relevance, enriches the top 10 per company with
  full contact details, researches each person's background, and outputs a ready-to-use
  prospect XLSX with one sheet per company — replacing the need for BitScale entirely.
---

# Apollo Prospect Research

This skill turns a list of company names into a ranked, enriched, research-backed prospect sheet
ready to drop into the SDR cadence. It uses Apollo to find people, LimeChat relevance scoring
to rank them, and Apollo enrichment to get their contact details.

---

## Step 1 — Parse the input

The user will provide target companies in one of these formats:
- An uploaded `.xlsx` or `.csv` file with a column of company names (and optionally domains)
- A typed list of company names in the chat

Extract: **Company Name** and **Domain** (if provided). If domain is missing, you'll search by
company name keyword — that's fine, just slightly less precise.

If the file has more than 20 companies, ask the user which ones to prioritise before proceeding,
since searching all of them will be slow and expensive on credits.

---

## Step 2 — Search Apollo for candidates

For each company, call `apollo_mixed_people_api_search` with:
- `q_organization_domains_list`: [domain] — if domain is known
- `q_keywords`: company name — if no domain
- `person_seniorities`: ["c_suite", "vp", "director", "head"]
- `person_titles`: see the title list below
- `per_page`: 50 (fetch more to have a good pool to rank from)
- `include_similar_titles`: false (strict match only — prevents Apollo from returning unrelated roles)

**Title list to search — DIGITAL MARKETING ONLY:**
```
Chief Marketing Officer, Chief Digital Officer, Chief Customer Officer,
VP Digital Marketing, VP Marketing, VP Customer Experience, VP Growth, VP Digital,
Head of Digital Marketing, Head of Digital, Head of Marketing, Head of CX,
Head of Growth, Head of Consumer Marketing, Head of Brand, Head of E-commerce,
Director of Digital Marketing, Director of Digital, Director of Marketing,
Director of CX, Director of Growth, Director of Brand Marketing,
Digital Marketing Head, Digital Marketing Director
```

**HARD EXCLUSION — skip these people entirely during search result processing:**
Any person whose title contains any of the following words should be dropped from the candidate
pool immediately, before scoring. Do not score them, do not show them to the user.
```
HR, Human Resources, Talent, Recruitment, People Operations,
Legal, Compliance, General Counsel,
Finance, Accounting, Controller, Treasury,
IT Infrastructure, Network, DevOps, SRE,
Supply Chain, Procurement, Logistics, Warehouse,
Manufacturing, Plant, Production, Quality Assurance,
Safety, Environment, Sustainability,
R&D, Research and Development, Engineering (unless "Marketing Engineering")
```

The reason is important: these functions have zero purchasing authority for LimeChat's product
(conversational AI for customer experience). Including them wastes credits and makes the output
noisy. Be aggressive about filtering — it's better to show 7 strong marketing prospects than
10 padded with HR and legal.

Process each company's search results **separately** — do not pool across companies.
Remove duplicates within each company (same Apollo ID = same person).

---

## Step 3 — Score each candidate for LimeChat relevance

LimeChat sells AI agents for customer conversations — WhatsApp automation, voice AI, chat support
and sales. The ideal prospect is someone who owns digital customer touchpoints at a consumer-facing
brand with high inbound volume. Score each candidate 1–10 using this rubric:

**Role signals (add points):**
- Title contains "digital" or "CX" or "customer experience" or "growth" → +3
- Title contains "consumer" or "D2C" or "e-commerce" → +2
- Title is CMO or Chief Digital/Customer Officer → +2
- Title is VP or Head (not Director) → +1
- Ex-founder or startup background visible in Apollo employment history → +1

**Role penalty (subtract points):**
- Title contains "commercial vehicle", "fleet", "B2B", "institutional", "government" → -3
- Title contains "legal", "HR", "finance" → -4 (wrong function, skip entirely)

**Company signals (add points):**
- Company is D2C / consumer brand / retail / BFSI / hospitality / automotive passenger → +2
- Company uses Salesforce or Adobe Marketing Cloud (check Apollo `technology_names`) → +1
- Company has 500–50,000 employees (right size for LimeChat deal) → +1

**Score and rank PER COMPANY — not across companies.**
For each company, sort candidates by score descending and keep the **top 10**. If a company
has fewer than 10 marketing candidates after exclusion, that's fine — keep what you have and
note the gap.

This means if the user provides 5 companies, the output should contain up to 50 prospects
(10 per company), grouped by company.

Tell the user the full ranked list per company before enriching, so they can remove anyone
irrelevant. This avoids wasting Apollo lead credits on people they don't want.

---

## Step 4 — Confirm before enriching

Before calling `apollo_people_match`, tell the user:

> "I've found prospects across [N] companies. Enriching the top 10 per company ([total] people)
> will use **[total] Apollo lead credits** (you have [X] remaining). Here's the ranked list
> grouped by company — let me know if you want to remove anyone before I proceed."

Show the ranked list as a table **grouped by company**, with a company header row:

**[Company Name]** — [N] candidates found
| Rank | Name | Title | Score | Why |
|---|---|---|---|---|

Repeat for each company. Wait for confirmation (or "go ahead") before enriching.

---

## Step 5 — Enrich top candidates via Apollo

For each confirmed candidate, call `apollo_people_match` with:
- `id`: their Apollo ID (from Step 2 results)
- `first_name`: their first name
- `domain`: company domain
- `organization_name`: company name

Extract from the response:
- Full name (first + last)
- Email address (`contact.email` or `contact.contact_emails[0].email`)
- Phone number (`contact.phone_numbers[0].sanitized_number` — prefer type "other" over "work_hq")
- LinkedIn URL
- City / country
- Employment history (for research notes)
- Company technology stack (`organization.technology_names`)

---

## Step 6 — Research each person

For each enriched contact, synthesise a 2–3 line research note using:

1. **Their career path** (from Apollo employment history):
   - How long at current company?
   - Previous companies — startup? FMCG? agency? tech? This signals how progressive they are.
   - Any founder background? Strong signal for LimeChat conversations.

2. **Company tech stack** (from Apollo `technology_names`):
   - If they use Salesforce/HubSpot → CRM-savvy, will understand integration story
   - If they use Adobe Marketing Cloud → budget for martech, used to enterprise tools
   - If no CX tech visible → bigger greenfield opportunity

3. **LimeChat angle** — write one sentence on why LimeChat is a fit for this specific person:
   - e.g. "Owns EV digital marketing at Tata — high inbound query volume from EV buyers, WhatsApp
     would be natural channel for test drive scheduling and post-purchase support."

Keep research notes punchy. This feeds directly into SDR message personalisation.

---

## Step 7 — Build the output sheet

Use the xlsx skill to create a spreadsheet at:
`AI SDR/inputs/prospect_research_[YYYY-MM-DD].xlsx`

**Structure:** One sheet per company (sheet name = company name, truncated to 31 chars if needed).
Each sheet has the same column layout:

**Columns:**
| Column | Content |
|---|---|
| Rank | Relevance rank within this company (1 = best) |
| First Name | |
| Last Name | |
| Company | |
| Role / Title | |
| Email | |
| Phone | |
| LinkedIn URL | |
| Location | City, Country |
| Relevance Score | 1–10 |
| Why Relevant | 1-line reason |
| Research Notes | 2–3 lines on background + LimeChat angle |
| Tech Stack Signals | Comma-separated relevant tools from Apollo |
| Apollo ID | For future enrichment / deduplication |
| Date Researched | Today's date |

Also create a **"Summary"** sheet as the first sheet with one row per company:
| Company | Domain | Prospects Found | Top Prospect | Top Score | Key Insight |

Format all sheets cleanly:
- Freeze the header row
- Bold the header
- Colour the top 3 rows per company sheet in light green to highlight priority targets
- Auto-fit column widths

---

## Step 8 — Final summary

Tell the user:
- How many companies were searched
- Prospects found per company (e.g. "Tata Motors: 10, Mamaearth: 7, Policybazaar: 10")
- Total credits used
- Where the file is saved
- Top prospect per company with a one-liner on each
- Any companies where fewer than 10 digital marketing prospects were found (with a note on why)
- Prompt: "Want me to load these into the SDR tracker and generate personalised messages for them?"

This last prompt is important — it connects directly to the `ai-sdr-messages` skill and turns
research into action in one step.
