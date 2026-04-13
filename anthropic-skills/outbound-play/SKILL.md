---
name: outbound-play
description: >
  End-to-end outbound pipeline ("Play") that chains signal detection, Apollo prospect discovery,
  AI-personalized messaging, Gmail draft creation, HubSpot CRM logging, and Slack notification
  into one automated workflow. Use this skill EVERY TIME Aniket wants to run an outbound play,
  launch a prospecting campaign, go from signal to outreach, or says "run a play on these
  companies", "prospect and draft outreach for X", "launch outbound for [list]", "find prospects
  and write emails", "run the pipeline", "signal to outreach", "full outbound on [companies]",
  "enrich and draft for these targets", "new play", "outbound pipeline", "run Unify-style play",
  or provides a company list and wants the full treatment — prospect, personalize, draft, log.
  If Aniket only wants research without outreach, use apollo-prospect-research instead. If he
  only wants messages for an existing list, use ai-sdr-messages instead.
---

# Outbound Play — Signal-to-Outreach Pipeline

You are running an end-to-end outbound play for Aniket Bajpai, founder of LimeChat. This skill
orchestrates the full journey from signal/company input to drafted outreach sitting in Gmail,
logged in HubSpot, with a summary posted to Slack.

## Pipeline Overview

```
Signal Input → Company Enrichment → Prospect Discovery → Relevance Scoring
→ Contact Enrichment → Message Generation → Gmail Drafts → HubSpot Log → Slack Summary
```

Each step feeds the next. The skill handles the full chain — you should not stop partway
through unless Aniket explicitly asks to pause.

---

## Step 1: Parse the Signal Input

The play starts from one of three input types. Figure out which one Aniket is providing:

**A) Company list** (most common) — Aniket gives you company names, domains, or a file.
Parse them into a clean list of `{name, domain}` pairs. If he gives names without domains,
that's fine — Apollo can search by name.

**B) HubSpot signal** — Aniket says something like "deals that moved to X stage" or "new
companies added this week". Query HubSpot to pull the relevant companies:
- Use `search_crm_objects` with objectType "companies" or "deals"
- For deals, filter by `dealstage` or `createdate` as appropriate
- Extract company names and domains from the results
- Get associated contacts if they exist (useful context for later)

**C) Apollo ICP scan** — Aniket wants to discover net-new companies matching LimeChat's ICP.
Use `apollo_mixed_companies_search` with filters like:
- Industries: e-commerce, D2C, retail, hospitality, insurance, automotive, real estate
- Employee range: 201-10000+
- Locations: India (primarily), Southeast Asia, Middle East
- Technologies: Salesforce, Freshdesk, Zendesk, Shopify, WhatsApp Business API

**Confirm before proceeding**: Show Aniket the parsed company list and ask: "I've got [N]
companies ready. Want me to run the full play (prospect → personalize → draft → log), or
just prospect research for now?"

---

## Step 2: Company Enrichment

For each company, enrich via Apollo to get firmographic context that powers personalization later.

Use `apollo_organizations_enrich` (1 company) or `apollo_organizations_bulk_enrich` (up to 10).

Extract and store per company:
- Industry and sub-industry
- Employee count
- Revenue range
- Tech stack (especially CRM, support tools, messaging platforms)
- Funding stage and recent rounds
- HQ location

This context is critical for Step 6 (message personalization). Companies using Zendesk,
Freshdesk, or Intercom are warm — they already have CX tooling and are more likely to evaluate
LimeChat. Companies on Shopify or with WhatsApp Business API are strong signals.

**Credit note**: Enrichment consumes Apollo credits. If there are more than 10 companies,
confirm with Aniket before proceeding.

---

## Step 3: Prospect Discovery

For each company, find the right decision-makers using `apollo_mixed_people_api_search`.

**Search parameters**:
- `q_organization_domains_list`: [company domain]
- `person_seniorities`: ["director", "vp", "c_suite", "manager"]
- `person_titles`: LimeChat-relevant titles (see below)
- `per_page`: 25

**Target titles** (in order of relevance):
1. VP/Head of Customer Experience / Customer Success
2. VP/Head of Digital / Digital Transformation
3. Chief Digital Officer, Chief Customer Officer
4. VP/Head of Marketing / Growth Marketing
5. VP/Head of E-commerce / Online Sales
6. Director of Support / Service Operations
7. CTO / VP Engineering (for tech-led orgs)

**Hard exclusions** — skip anyone in: HR, Legal, Finance, Supply Chain, Manufacturing,
Procurement, Internal Audit, Compliance (unless compliance is customer-facing).

Collect per person: name, title, seniority, LinkedIn URL, Apollo person_id.

---

## Step 4: Relevance Scoring

Score each prospect 1-10 for LimeChat relevance. This determines who gets enriched (costs credits)
and who gets outreach.

**Scoring rubric**:

| Signal | Points |
|--------|--------|
| Title directly owns CX/support/WhatsApp channel | +3 |
| Title owns digital/e-commerce (indirect but strong) | +2 |
| Company uses competing/complementary tech (Zendesk, Freshdesk, Intercom, Gupshup, Haptik) | +2 |
| Company in LimeChat sweet-spot vertical (D2C, auto, hospitality, insurance, real estate) | +1 |
| Company size 500-5000 employees (enterprise sweet spot) | +1 |
| VP/C-suite seniority | +1 |
| India/SEA/ME location | +1 |
| Recent funding round (growth budget available) | +1 |

**Thresholds**:
- Score 7+ → Tier 1: Full enrichment + personalized outreach
- Score 5-6 → Tier 2: Enrichment + templated outreach
- Score < 5 → Skip (or flag for Aniket to review)

Present the scored list to Aniket: "Found [N] prospects across [M] companies. [X] are Tier 1,
[Y] are Tier 2. Enriching the top [Z] will use approximately [Z] Apollo credits. Proceed?"

---

## Step 5: Contact Enrichment

Enrich approved prospects using `apollo_people_match` to get:
- Verified email address
- Phone number (direct + corporate)
- Full current title and company
- LinkedIn profile URL

Use the person's Apollo ID, name, and domain for the best match rate. Enrichment is one person
at a time — batch using `apollo_people_bulk_match` if available, otherwise sequential.

After enrichment, you should have for each prospect:
- Name, title, company, domain
- Email (verified preferred)
- Phone
- LinkedIn URL
- Relevance score + reasoning
- Company context from Step 2

---

## Step 6: Message Generation

Generate personalized multi-channel messages for each enriched prospect. This is the core
value — every message should feel hand-written, not templated.

### 6A: Email (primary channel)

**Structure**:
- Subject: Short, specific, no clickbait. Reference their company or a specific challenge.
- Line 1: Personal hook — something specific to THEM (title, company initiative, tech stack)
- Line 2-3: Bridge to LimeChat's value — connect their world to what LimeChat does
- Line 4: Proof point — a relevant customer result (match industry/use case)
- Line 5: Soft CTA — "Would it make sense to explore this?" or "Happy to share how [similar company] did it"

**Personalization depth by tier**:
- Tier 1: Deep personalization. Reference their specific tech stack, company initiatives, or
  industry challenges. Use company enrichment data.
- Tier 2: Light personalization. Reference their industry and role, but less company-specific.

**Proof points to rotate** (match to prospect's industry):
- Auto/mobility: "Mahindra saw 40% reduction in support tickets with our AI agent"
- Hospitality: "Taj Hotels handles 80% of guest queries automatically via WhatsApp"
- D2C/e-commerce: "Mamaearth increased repeat purchase rate by 25% with WhatsApp commerce"
- Insurance: "Policybazaar automated 60% of policy renewal conversations"
- General enterprise: "Our enterprise clients typically see 3x ROI within 6 months"

**Tone**: Builder/practitioner. "One thing we've seen deploying AI agents for [industry]..."
NOT salesy or over-eager. Aniket is a founder reaching out peer-to-peer.

### 6B: LinkedIn connection note (< 300 chars)

Short, warm, peer-to-peer. Reference one specific thing about them or their company.
No pitch — just establish the connection. Example: "Hi [Name] — been following what
[Company] is doing with [specific initiative]. Building something at LimeChat that's
relevant to your world. Would love to connect."

### 6C: WhatsApp message (if phone available)

Ultra-concise, conversational. 2-3 lines max. Works as a follow-up nudge after email,
not a cold opener. Example: "Hi [Name], Aniket here from LimeChat. Sent you a note about
[topic] — thought it might be relevant given [Company]'s focus on [X]. Happy to chat if
useful."

### 6D: Call brief (not a script — prep notes)

- Opener: 1 line connecting Aniket to their world
- 2 discovery questions tailored to their role and company
- 1 proof point ready to deploy
- Objection prep: likely pushback based on their company profile

---

## Step 7: Gmail Draft Creation

For every Tier 1 and Tier 2 prospect with a verified email, create a Gmail draft.

Use `gmail_create_draft` with:
- `to`: prospect's email
- `subject`: the personalized subject from Step 6A
- `body`: the full email body from Step 6A
- `contentType`: "text/plain" (Aniket prefers plain text outreach — it converts better than HTML)

**Important**: These are drafts, not sent emails. Aniket reviews and sends manually. This is
deliberate — outbound from a founder's inbox needs a human check.

After creating drafts, note the draft IDs for the summary.

---

## Step 8: HubSpot CRM Logging

Log all pipeline activity back to HubSpot so nothing falls through the cracks.

### 8A: Create/update contacts

For each enriched prospect, check if they already exist in HubSpot:
- Search with `search_crm_objects` (objectType: "contacts", query by email)
- If exists: update with any new data from Apollo enrichment
- If new: create contact via `manage_crm_objects` with properties:
  - `email`, `firstname`, `lastname`, `jobtitle`, `company`, `phone`
  - `lifecyclestage`: "lead"
  - `hs_lead_status`: "NEW" (or "OPEN")

**Always confirm with Aniket before creating/updating HubSpot records.** Show a summary table:
"Creating [N] new contacts and updating [M] existing ones. Approve?"

### 8B: Create notes

For each contact, add a note with:
- Source: "Outbound Play — [date]"
- Relevance score and reasoning
- Company context highlights
- Which channels were drafted (email, LinkedIn, WhatsApp)
- Any specific talking points

### 8C: Associate with deals (if applicable)

If the play was triggered by a HubSpot deal signal (Step 1B), associate the new contacts
with the relevant deal.

---

## Step 9: Slack Summary

Post a play summary to Slack so Aniket has a quick reference.

Find the `#aniket-daily-digest` channel using `slack_search_channels`, then `slack_send_message`.

**Summary format**:

```
🎯 *Outbound Play Complete — [Date]*

*Companies targeted*: [N]
*Prospects found*: [total] ([Tier 1 count] Tier 1, [Tier 2 count] Tier 2)
*Emails drafted*: [N] (check Gmail drafts)
*HubSpot contacts created*: [N new] / [M updated]
*Apollo credits used*: ~[N]

*Top Tier 1 prospects*:
• [Name] — [Title] @ [Company] (Score: [X]/10)
• [Name] — [Title] @ [Company] (Score: [X]/10)
• [Name] — [Title] @ [Company] (Score: [X]/10)

*Next steps*: Review Gmail drafts → Send → Follow up on LinkedIn
```

---

## Step 10: Final Output

After posting to Slack, present Aniket with:

1. **Summary stats** (same as Slack message)
2. **Link to Gmail drafts** — tell him to check Drafts in Gmail
3. **Full prospect sheet** — save to `AI SDR/inputs/play_[YYYY-MM-DD].xlsx` with columns:
   Company, Name, Title, Email, Phone, LinkedIn, Score, Tier, Email Status, HubSpot ID
4. **Message log** — save to `AI SDR/logs/play_messages_[YYYY-MM-DD].md` with all generated
   messages organized by prospect

If the XLSX or markdown outputs aren't possible (no file system access), present the data
in a clean table in the conversation.

---

## Error Handling

- **Apollo rate limits**: If you hit limits, pause and tell Aniket how many are done vs remaining
- **No email found**: Flag the prospect — suggest LinkedIn as primary channel instead
- **HubSpot duplicate**: Always search before creating. If duplicate, update don't create
- **Gmail draft fails**: Log the error, continue with remaining prospects, report at end
- **Partial completion**: If any step fails mid-way, complete what you can and give Aniket
  a clear status: "Completed steps 1-5 for all 8 companies. Step 6 (messaging) done for 5/8.
  Gmail drafts created for 4/8. Here's what's left..."

---

## Key Principles

1. **Always confirm before spending credits** — Apollo enrichment isn't free
2. **Always confirm before writing to HubSpot** — CRM is sacred
3. **Drafts, not sends** — email goes to Gmail drafts for human review
4. **Personalization > volume** — 5 great emails beat 50 generic ones
5. **Show your work** — at each checkpoint, show Aniket what you found before proceeding
6. **Log everything** — every action should be traceable in HubSpot, Slack, and the output files
