---
name: ops-morning-planner
description: >
  Morning action planner for Aniket Bajpai (LimeChat). Use this skill EVERY TIME Aniket wants
  to plan his day, get action suggestions, or run the morning planner. Trigger when he says
  "run the morning planner", "what should I action today", "suggest today's actions",
  "what do I need to push forward", "plan my morning", "run the planner", "what actions
  should I take today", or any variation of wanting a proposed action plan rather than just
  a passive digest. This skill reads all active initiatives, scans all signal sources, then
  proposes specific pre-drafted actions for Aniket to approve. Nothing is executed until
  Aniket explicitly approves. After approval, Claude executes the approved actions and
  reports back.
---

# Ops: Morning Planner

Aniket's daily Sense → Plan → Approve → Execute loop.

This is NOT a passive brief. The output is a numbered list of proposed actions with pre-drafted
content, each ready to execute on approval. Nothing fires until Aniket says so.

---

## Config

Notion Initiatives DB: `collection://335bbc14-e2a5-418f-a624-eb3424aa0c18`
Notion Tasks DB: `collection://a6e370ae-a5ed-4c3d-9bed-f1f7710ab505`
Notion Contacts DB: `collection://a9933d4d-7886-4310-91a3-411352721f5a`
HubSpot account: app-eu1.hubspot.com (ID: 25337516)
Gmail: aniket@limechat.ai

---

## Phase 1: SENSE — Load all signals

Run all of the following in parallel where possible:

**1a. Load active initiatives**
Query Notion Initiatives DB for all `Status = Active` initiatives, ordered by Priority.
For each, extract: `Name`, `Priority`, `Slack Channels`, `Meeting Pattern`, `Owner`,
`Notes`, `Deal Tracker URL`, `CRM URL`.

**1b. Load open tasks**
Query Notion Tasks DB for `Status = Open` OR `Status = In Progress`.
Note `Task`, `Initiative`, `Assignee`, `Due Date`, `Action Type`.
Flag overdue (Due Date < today) and due-today separately.

**1c. Scan Slack channels (last 24h)**
For each initiative's mapped Slack channels, fetch messages from the last 24 hours.
For `#client-o-*` pattern: use `slack_search_channels` to resolve all matching channels first.
Extract: unanswered questions, blockers, escalations, @Aniket mentions, stalled threads.

**1d. Scan TLDV (yesterday's meetings)**
List meetings from yesterday. For each, fetch highlights.
Match to initiatives via `Meeting Pattern` field.
Extract: decisions made, action items assigned to Aniket, risks/blockers raised.

**1e. Scan Gmail for Enterprise Sales (last 48h)**
Pull top 15 active HubSpot deals. For each, search Gmail for prospect emails in last 48h.
Flag NEEDS REPLY threads only — last message is from prospect, no LimeChat reply.

**1f. Check Google Calendar (today)**
List today's calendar events. Flag: meetings starting in < 2 hours (need prep now),
external meetings with prospects/partners (may need pre-call context).

---

## Phase 2: PLAN — Generate proposed actions

This is the intelligence step. For each P1 initiative, identify the single highest-leverage
action Aniket can take today to move it forward. For P2, only flag if something is urgent
(overdue task, escalation, explicit blocker).

**Priority order for selecting the action per initiative:**

1. 🔴 **Overdue task with assignee** → Draft a nudge message to the assignee
2. 🔴 **Prospect/external email NEEDS REPLY** → Draft a reply email
3. 🟠 **Unanswered question in Slack > 4 hours old** → Draft a reply or escalation
4. 🟠 **Blocker explicitly mentioned** → Draft a message to unblock or escalate
5. 🟡 **Initiative silent for 3+ days** → Draft a check-in to the owner
6. 🟡 **Meeting today with no prep done** → Propose a quick prep note or task
7. 🟢 **Next step from initiative Notes field** → Draft a message or task to push it forward
8. 🟢 **Open task with no assignee** → Propose assigning it and nudging the right person

**For each proposed action, generate:**
- A one-line reason (what signal triggered this)
- The exact draft content (Slack message, email body, Notion task, etc.) — write it out in full,
  don't use placeholders like [NAME]. Pull the actual name from Contacts DB if needed.
- The specific tool that will execute it: `slack_send_message`, `gmail_create_draft`,
  `notion-create-pages`, `gcal_create_event`, etc.

**Limits:** Max 2 actions per initiative. Max 10 actions total. P1 initiatives first.
If an initiative has no actionable signal today, skip it — don't force an action.

---

## Phase 3: PRESENT — Show plan in Cowork and STOP

Format the plan as follows and return it in the Cowork chat. DO NOT execute anything yet.

```
🎯 Morning Action Plan — [Day, Date, IST]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[1] [Initiative Name] — [One-line action title]
📍 [Reason: what signal triggered this]
[💬 / ✉️ / 📋 / 📅] [Draft content — write out the full message/email/task]
🔧 Will: [tool name] → [target: channel/person/system]

[2] [Next action]
...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[N actions proposed across X initiatives]

Reply with:
• "approve all" — execute everything
• "approve 1, 3, 5" — execute specific items
• "approve 2 but change the message to: ..." — modify then execute
• "skip 4" — drop an item
• "explain 3" — show the reasoning behind an action before deciding
```

Icons for draft content type:
- 💬 Slack message (DM or channel)
- ✉️ Gmail draft
- 📋 Notion task
- 📅 Calendar event
- 🔔 HubSpot update

**CRITICAL: Stop here. Do not execute anything. Wait for Aniket's reply.**

---

## Phase 4: EXECUTE — Run approved actions

After Aniket replies with his approval:

1. Parse which items are approved, skipped, or modified
2. For modified items, update the draft content before executing
3. Execute each approved action using the specified tool
4. After all executions, report back:

```
✅ Done — [N] actions executed

[1] ✅ Slack DM sent to @Arjun
[2] ✅ Gmail draft created — "Re: Mahindra POC" (in your Drafts)
[3] ⏭️ Skipped
[4] ✅ Notion task created — "Confirm Karix gaps" assigned to Sridhar
```

If any action fails, report it clearly with the error and offer to retry or do it differently.

---

## Action-drafting guidelines

**Slack messages:** Keep them short, natural, peer-to-peer. Aniket's tone is direct and
conversational — no corporate phrasing. Use first names. Example:
  Good: "Hey Arjun, any update on Mahindra legal? Should I loop in Saahil?"
  Bad: "Hi Arjun, I wanted to follow up regarding the status of the Mahindra deal..."

**Gmail drafts:** Slightly more formal for external prospects. Clear subject line.
One ask per email. Flag as draft — never send directly.

**Notion tasks:** Set Status = Open, Assignee = relevant person, link to correct Initiative.
If due date is clear from context, set it. Otherwise leave blank.

**Calendar events:** Include: title, duration (default 30 min), attendees from Contacts DB,
video link if external.

---

## Reasoning rules

- If an initiative has a defined "Next Steps" in its Notes field, that should be the default
  action unless a higher-priority signal (overdue task, blocker) overrides it
- If the same person owns multiple stalled tasks across initiatives, batch them into one message
  rather than sending separate nudges
- For Enterprise Onboarding: check the `#client-o-*` channels first — a client implementation
  blocker always outranks everything else
- For fundraise: any signal from investors (Ankita, Akhil, external VCs) is highest priority
- Never propose an action that was already taken today (check last message timestamps)
- If today is Monday, look back 72h for signals (covers the weekend)

---

## Notes

- This skill runs best at 8–9am IST when yesterday's signals are fresh and today's calendar
  is loaded
- All times in IST (UTC+5:30)
- The planner does not post to Slack — it presents in Cowork for review. The ops-daily-brief
  skill handles Slack posting if needed separately.
