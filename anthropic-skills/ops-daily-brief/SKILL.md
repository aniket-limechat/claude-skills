---
name: ops-daily-brief
description: >
  Morning operations digest for Aniket Bajpai (LimeChat). Use this skill EVERY TIME Aniket
  wants his daily briefing, morning digest, or cross-initiative status check. Trigger when he
  says "run my morning brief", "give me today's brief", "what do I need to action today",
  "run ops brief", "daily digest", "what's happening across initiatives", "catch me up for the
  day", or any variation of wanting a structured daily overview. Also trigger when he says
  "run the brief and post to Slack" or "schedule the morning brief". This skill reads all active
  initiatives from Notion, scans their mapped Slack channels for signals from the last 24h,
  checks open and overdue tasks, surfaces TLDV highlights from yesterday's meetings, and
  produces a structured digest grouped by initiative priority — then posts it to
  #aniket-daily-digest on Slack.
---

# Ops: Daily Brief

Produces Aniket's morning intelligence digest across all active initiatives. Reads live signals
from Slack, Notion Tasks, TLDV, and Gmail, then posts a priority-ordered brief to
#aniket-daily-digest.

The goal is signal, not noise. Each initiative section should answer: *What happened? What's
blocked? What does Aniket need to do today?*

---

## Config

Config file: `/Users/quantumcoder/Documents/Claude/Task Tracker/config.md`
Notion Initiatives DB: `collection://335bbc14-e2a5-418f-a624-eb3424aa0c18`
Notion Tasks DB: `collection://a6e370ae-a5ed-4c3d-9bed-f1f7710ab505`
Post destination: `#aniket-daily-digest` on Slack

---

## Step 1: Load active initiatives from Notion

Query the Initiatives DB for all pages with `Status = Active`, ordered by Priority (P1 first).
For each initiative, extract:
- `Name`, `Priority`, `Slack Channels`, `Meeting Pattern`, `Notes`, `Owner`, `Deal Tracker URL`

This is the dynamic map that drives the rest of the skill — don't hardcode initiative names.

Use `notion-query-data-sources` or `notion-fetch` on `collection://335bbc14-e2a5-418f-a624-eb3424aa0c18`.

---

## Step 2: Pull open/overdue tasks from Notion

Query Tasks DB for tasks where `Status = Open` OR `Status = In Progress`, sorted by Due Date ascending.
For each task, note: `Task`, `Initiative`, `Assignee`, `Due Date`, `Action Type`.

Flag any tasks where Due Date is today or in the past — these are **overdue/due today** and should
be highlighted prominently in the brief.

---

## Step 3: Scan Slack channels per initiative

For each initiative that has Slack channels mapped:
- Use `slack_read_channel` to fetch messages from the last 24 hours
- For channels with wildcard patterns (e.g., `#client-o-*`), use `slack_search_channels` to list
  all matching channels first, then read each
- Focus on: unresolved questions, blockers mentioned, decisions needed, escalations

Signals to flag:
- Messages ending in `?` that haven't been answered
- Words like "blocked", "stuck", "waiting on", "urgent", "escalate", "SOS"
- Action items directed at Aniket by name or @mention

Skip channels with zero relevant activity — don't pad the brief with noise.

For Enterprise Onboarding specifically: scan `#onboarding-enterprise` + all `#client-o-*` channels.
Look for implementation blockers, delayed go-lives, and client-side issues needing Aniket's call.

---

## Step 4: Scan TLDV for yesterday's meetings

Fetch meetings from TLDV using `list-meetings` filtered to yesterday's date.
For each meeting, use `get-highlights` to extract key points.

Match meetings to initiatives using the `Meeting Pattern` field — e.g., if an initiative has
"voice AI, voice bot", match meetings whose title contains those terms.

For each matched meeting, extract:
- Key decisions made
- Action items (especially ones assigned to Aniket)
- Blockers or risks raised
- Customer signals (objections, feature requests, competitor mentions)

Unmatched meetings: surface them briefly at the bottom as "Other meetings".

---

## Step 5: Gmail scan (Enterprise Sales only)

For the Enterprise Sales initiative, run a lightweight version of the enterprise email scan:
- Pull top 10 active HubSpot deals
- Search Gmail for any prospect email activity in the last 24h
- Flag only NEEDS REPLY threads

Use HubSpot account: app-eu1.hubspot.com (account ID: 25337516)
This step can be skipped if it takes too long — mark as "(email scan skipped)" in output.

---

## Step 6: Compose and post the brief

Compose the brief grouped by initiative, P1 first. Only include initiatives with actual signals —
don't force a section for an initiative that had zero activity.

**Format:**

```
🧠 *Aniket's Daily Brief — [Day, Date]*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

*🔴 P1 — [Initiative Name]*
• [Signal or update from Slack/TLDV/email]
• [Blocker or open question, if any]
⚡ *Actions:* [Specific things Aniket needs to do today]
📋 *Open tasks:* [Count and names of overdue/due-today tasks, if any]

*🔴 P1 — [Next Initiative]*
...

*🟡 P2 — [Initiative Name]*
...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 *Summary:* X initiatives active · X tasks due today · X blockers to clear
```

Rules:
- Keep each initiative section to 3–5 bullet points max
- Be specific: name the person, the client, the deal, not just "there was an update"
- If an initiative has no signals and no open tasks, omit it entirely
- The "Actions" line is the most important — make it concrete and actionable
- Post to #aniket-daily-digest using `slack_send_message`

---

## Handling wildcards in Slack channels

For `#client-o-*` pattern:
1. Use `slack_search_channels` with query `client-o-` to get all matching channels
2. Read each one individually using `slack_read_channel`
3. Only surface channels with meaningful activity (skip if last message > 24h ago)

---

## Graceful degradation

If a tool fails mid-run:
- Skip that data source for that initiative, note it as "(data unavailable)"
- Continue with remaining initiatives
- Never stall the entire brief because one channel or one TLDV meeting failed

---

## Notes

- Always use today's IST date in the header (UTC+5:30)
- If running before 9am IST, look back 24h from now (captures previous day's activity)
- Do not include raw Slack message text verbatim — synthesize into signals
- Do not hallucinate signals — if there's nothing actionable, say so
