---
name: ops-initiative-brief
description: >
  On-demand deep-dive briefing on a single initiative for Aniket Bajpai (LimeChat). Use this
  skill EVERY TIME Aniket wants a focused status on one initiative. Trigger when he says "brief
  me on [initiative]", "what's happening with [initiative]", "give me a status on [name]",
  "what are the open tasks for [initiative]", "catch me up on fundraise / enterprise sales /
  voice AI / onboarding / partnerships / burn", "what do I need to do on [initiative]", or any
  variation of wanting to go deep on a specific initiative rather than all of them. Also trigger
  when he asks about a specific person's involvement, like "what's Dipti working on" or "what's
  the status with Netcore". This skill loads the initiative from Notion, scans all its Slack
  channels deeply, pulls all open tasks, checks relevant TLDV meetings, and returns a
  comprehensive but concise brief with clear next actions.
---

# Ops: Initiative Brief

On-demand intelligence brief for a single initiative. Deeper than the daily brief — goes further
back in time and surfaces all context needed to walk into a meeting or make a decision.

---

## Config

Notion Initiatives DB: `collection://335bbc14-e2a5-418f-a624-eb3424aa0c18`
Notion Tasks DB: `collection://a6e370ae-a5ed-4c3d-9bed-f1f7710ab505`
Notion Contacts DB: `collection://a9933d4d-7886-4310-91a3-411352721f5a`

---

## Step 1: Identify the initiative

If Aniket names an initiative explicitly, search the Notion Initiatives DB for a matching page
by name (fuzzy match is fine — "voice AI" → "Voice AI GTM").

If Aniket names a person (e.g., "brief me on what Dipti is working on"), look up that person in
the Contacts DB, get their linked initiatives, and run this skill for each one.

If the initiative isn't found, ask Aniket to clarify.

Once matched, load: `Name`, `Priority`, `Status`, `Slack Channels`, `Meeting Pattern`,
`Owner`, `Deal Tracker URL`, `CRM URL`, `Notes`.

---

## Step 2: Pull all open tasks for this initiative

Query the Tasks DB filtered to this initiative's URL.
Return all tasks with `Status ≠ Done` and `Status ≠ Cancelled`.

For each task: `Task name`, `Status`, `Assignee`, `Due Date`, `Action Type`, `Context`, `Source Link`.

Sort by: Overdue first → Due today → Due soon → No due date.

---

## Step 3: Scan Slack channels (last 7 days)

For each Slack channel mapped to this initiative:
- Read messages from the last 7 days using `slack_read_channel`
- For wildcard channels (e.g., `#client-o-*`), resolve all matching channels first

Extract:
- Unanswered questions or decisions pending
- Blockers and their current owners
- Recent progress or milestones
- Any escalations or urgency signals
- Action items directed at Aniket

---

## Step 4: Check TLDV for recent meetings

List meetings from the last 14 days using `list-meetings`.
Match to this initiative using the `Meeting Pattern` field.

For each matched meeting: use `get-highlights` to extract:
- Key decisions
- Action items assigned to Aniket or the initiative owner
- Risks or blockers raised
- Customer/partner signals

---

## Step 5: Compose the brief

```
📋 *Initiative Brief: [Name]* ([Priority] · [Status])
Owner: [Owner] | Updated: [today's date]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

*📍 Current Status*
[2–3 sentence summary of where this initiative stands based on all signals]

*🚨 Blockers*
• [Specific blocker, who owns it, how long it's been stuck]
(or "None identified")

*✅ Open Tasks ([N] total)*
🔴 Overdue: [task — assignee]
🟡 Due today: [task — assignee]
⬜ Upcoming: [task — assignee — due date]

*📣 Slack signals (last 7 days)*
• [Key signal from Slack, synthesized — not raw text]

*🎙 Meeting highlights (last 14 days)*
• [Key point from TLDV, with meeting name/date]
(or "No meetings found matching this initiative")

*⚡ Recommended Actions for Aniket*
1. [Most urgent action]
2. [Second action]
3. [Third action if applicable]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Keep it tight — the brief should be readable in 60 seconds. If there's genuinely a lot of
complex context, add a "Full context" section at the bottom but keep the top summary concise.

---

## Creating tasks from the brief

If Aniket reviews the brief and says "create tasks for these actions" or "add that to my tracker",
create tasks in the Notion Tasks DB:
- `Task`: action item description
- `Status`: Open
- `Action Type`: appropriate type (Follow-up, Decision, Review, etc.)
- `Assignee`: Aniket (or delegate if clear from context)
- `Initiative`: link to this initiative's Notion URL
- `Source`: Slack / TLDV / Manual as appropriate

---

## Notes

- Be specific with names, dates, and deal/client names — vague summaries are useless
- If Slack or TLDV have no data, say so clearly rather than speculating
- The recommended actions section is the most important — it should be immediately actionable
