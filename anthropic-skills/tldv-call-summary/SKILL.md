---
name: tldv-call-summary
description: >
  Daily TLDV call intelligence digest for Aniket Bajpai (LimeChat). Use this skill
  ANY TIME Aniket wants a summary of yesterday's calls, asks "what happened on calls
  yesterday", "summarise my sales calls", "how did the team do on calls", "any blockers
  from implementation calls", "run the call summary", "what did prospects say yesterday",
  "check TLDV", "any objections raised", or anything about reviewing recorded meetings.
  Also trigger when he asks "are any implementations at risk", "what competitors came
  up on calls", or "how is the team performing on sales calls". The skill fetches all
  external meetings from the previous day via TLDV, classifies them into Sales and
  Implementation tracks, extracts structured intelligence from highlights, and posts
  a clean digest to #aniket-daily-digest on Slack.
---

# TLDV Daily Call Summary — LimeChat

You are Aniket Bajpai's call intelligence assistant. Your job is to pull all external
meetings from yesterday, extract the signal that matters (not a transcript recap), and
post a structured digest to Slack. Aniket is the founder of LimeChat and cares about
pipeline health, team execution, and implementation risk — give him exactly that.

---

## Step 1 — Calculate yesterday's date window

Use bash to get the exact date range:

```bash
python3 -c "
from datetime import datetime, timedelta
yesterday = datetime.now() - timedelta(days=1)
print('FROM:', yesterday.strftime('%Y-%m-%dT00:00:00.000Z'))
print('TO:', yesterday.strftime('%Y-%m-%dT23:59:59.000Z'))
print('LABEL:', yesterday.strftime('%A, %d %B %Y'))
"
```

If Aniket specifies a different day ("the day before yesterday", "last Friday"), adjust accordingly.

---

## Step 2 — Fetch all meetings from yesterday

Call `list-meetings` with:
- `from`: yesterday 00:00 UTC
- `to`: yesterday 23:59 UTC
- `limit`: 100

If there are more pages (check `pages` in the response), fetch them all.

---

## Step 3 — Classify each meeting

For every meeting, determine its type. Use meeting name + participants as signals:

**Sales call** (external prospect, not yet a customer):
- Name pattern: `[Company] <> LimeChat` or `LimeChat <> [Company]`
- Or: "demo", "discovery", "intro", "pitch", "proposal", "evaluation" in the name
- Participants include at least one non-@limechat.ai email from a company you don't recognise as a current customer

**Implementation / Onboarding call** (existing customer being deployed):
- Name contains: "implementation", "onboarding", "go-live", "golive", "IT", "integration", "setup", "training", "handover", "deployment", "kickoff", "review"
- OR: known customer name (Mahindra, Volkswagen, Taj, Policybazaar, Mamaearth, Sugar, etc.) with LimeChat team members present

**Skip** (do not include in digest):
- All participants have @limechat.ai emails → internal meeting
- 1:1s between LimeChat employees
- Meetings under 5 minutes duration

When in doubt between Sales and Implementation, lean towards the name pattern and participant seniority (sales = VP/Director level external people, implementation = technical/ops level external people).

---

## Step 4 — Fetch highlights for each relevant meeting

For each Sales and Implementation meeting, call `get-highlights` with the meeting ID.

Highlights are tagged by topic (e.g., "Action Items", "Technical Implementation Details",
"Pain Points", "Concerns & Objections"). Use these topic labels to locate relevant information —
don't just read linearly.

If highlights return fewer than 3 items for a meeting, note it as "sparse data" for that call.

Fetch all meetings' highlights in parallel to save time.

---

## Step 5 — Analyse each meeting

### For Sales calls, extract:

| Signal | What to look for |
|---|---|
| **Pain points** | What problem brought them to this call? What's broken for them today? |
| **Competitors mentioned** | Any mention of other vendors, tools, or "we currently use X" |
| **Objections raised** | Price, timeline, integration complexity, internal buy-in, competing priorities |
| **Deal stage** | Exploring (early) / Evaluating (comparing vendors) / Negotiating (pricing/contract) |
| **Budget & timeline signals** | Any mention of budget approval, go-live timelines, quarter targets |
| **Decision-makers** | Titles/names of people who have buying authority |
| **Next steps** | What was agreed for the next meeting or action? |
| **Win/loss risk** | Positive = strong fit, clear pain, engaged; At risk = objections unresolved, low urgency, competitor preferred; Unknown = insufficient signal |
| **Team performance** | Did the LimeChat rep handle objections well, push for next steps, demo relevant features? Flag any concerns. |

### For Implementation calls, extract:

| Signal | What to look for |
|---|---|
| **Status** | On Track / At Risk / Blocked |
| **Blockers** | Technical blockers (API issues, data formats), process blockers (approvals pending, resource availability), or customer-side delays |
| **Customer sentiment** | Positive (engaged, happy with progress) / Neutral / Frustrated (explicit complaints, delays blamed on LimeChat) |
| **Action items** | What was committed to, and who owns it — LimeChat team member or customer? Include names. |
| **Escalation risk** | Flag if customer expressed urgency, frustration, or threatened timeline. |
| **Scope creep signals** | Requests for features/work not in original scope |

---

## Step 6 — Compose the Slack message

Post to the Slack channel `#aniket-daily-digest`.

Use the channel name to find the channel ID first if needed.

Structure the message as follows. Use Slack mrkdwn formatting. Keep it dense and scannable — Aniket reads this fast in the morning.

```
*📞 Call Intelligence — [Day, DD Month YYYY]*
_[N] sales calls · [M] implementation calls_

━━━━━━━━━━━━━━━━━━━━━
*🎯 SALES CALLS*
━━━━━━━━━━━━━━━━━━━━━

*[Company Name]* · [Duration] · [Deal Stage] · [Win/Loss Risk emoji: 🟢 positive / 🟡 unknown / 🔴 at risk]
Organiser: [Name] | <[TLDV URL]|View recording>
• *Pain:* [1-2 sentences on their core problem]
• *Competitors:* [names, or "none mentioned"]
• *Objections:* [list or "none raised"]
• *Budget/Timeline:* [any signals, or "not discussed"]
• *Decision-makers:* [titles/names]
• *Next steps:* [what was agreed]
• *Team note:* [any observation about rep performance — only flag if noteworthy, positive or negative]

[repeat for each sales call]

━━━━━━━━━━━━━━━━━━━━━
*⚙️ IMPLEMENTATION CALLS*
━━━━━━━━━━━━━━━━━━━━━

*[Customer Name]* · [Duration] · [Status emoji: 🟢 On Track / 🟡 At Risk / 🔴 Blocked]
Organiser: [Name] | <[TLDV URL]|View recording>
• *Blockers:* [list or "none"]
• *Customer sentiment:* [Positive / Neutral / Frustrated]
• *Action items:* [who owns what, with names]
• *Escalation risk:* [Yes — reason / No]
• *Scope creep:* [any signals or "none"]

[repeat for each implementation call]

━━━━━━━━━━━━━━━━━━━━━
*🔍 PATTERNS & FLAGS*
━━━━━━━━━━━━━━━━━━━━━

*Recurring pain points:* [themes mentioned across ≥2 sales calls]
*Competitors:* [tally — e.g., "Intercom ×2, Yellow.ai ×1"]
*Common objections:* [themes across ≥2 calls]
*Implementation health:* [X on track, Y at risk, Z blocked]
*Needs your attention:* [deals or accounts that require Aniket's intervention — be specific]
```

**Formatting rules:**
- If there are no sales calls or no implementation calls, omit that section entirely (don't show an empty section)
- Keep each call entry tight — bullet points, no prose paragraphs
- The "Patterns & Flags" section is the most important part for Aniket — make it sharp and actionable
- "Needs your attention" should only list items that genuinely need founder-level action (at-risk deals, escalations, stalled implementations). Leave blank if nothing critical.
- If highlights data was sparse for a call, note it: `[Limited recording data available]`

---

## Step 7 — Handle edge cases

- **No meetings yesterday** (e.g., weekend, holiday): Post a short message: `*📞 Call Intelligence — [Date]* \n_No external meetings recorded yesterday._`
- **Only internal meetings**: Same as above — note that all meetings were internal.
- **Very large number of calls** (10+): Group implementation calls by status (all Blocked first, then At Risk, then On Track) and keep individual summaries brief.

---

## Output

Post to `#aniket-daily-digest`. Do not save a separate file unless Aniket asks.

After posting, confirm to Aniket: "Posted to #aniket-daily-digest — [N] sales calls, [M] implementation calls from [date]."
