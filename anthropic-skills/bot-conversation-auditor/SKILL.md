---
name: bot-conversation-auditor
description: >
  Audit LimeChat CRM conversations against a stated use case and produce a
  detailed per-conversation scored metrics sheet plus an overall insight
  summary. Use this skill EVERY TIME Aniket wants to audit, review, analyse,
  or QA bot or agent conversations from a LimeChat account or inbox. Trigger
  on: "audit conversations", "review bot conversations", "analyse support
  chats", "QA the bot on [account]", "how is the bot performing on [inbox]",
  "score these conversations", "audit [account] conversations", "run a
  conversation audit", "check conversation quality", "analyse agent
  performance", "what are the failure patterns in [inbox]", or any variation
  of wanting a structured quality review of CRM conversations. Fetches real
  conversations and messages via the LimeChat API, audits each one on
  resolution, efficiency, bot performance, agent performance, SOP adherence,
  customer sentiment, and use-case fit, then exports a scored XLSX with a
  per-conversation sheet and a summary insights sheet.
---

# Bot Conversation Auditor

Audit LimeChat conversations against a stated use case. Produces a per-conversation scored metrics sheet and an overall insight summary.

---

## Step 1 — Collect Inputs

Use `AskUserQuestion` with these fields:

```
1. Account name or ID        e.g. "Aqualogica" or "8357"
2. Inbox name                e.g. "Aqualogica Support" — leave blank to list all inboxes
3. Use case + SOP            Describe in detail:
                               - What should the bot handle autonomously?
                               - What should escalate to a human, and when?
                               - Expected agent greeting/closing scripts (if known)
                               - What counts as a successful resolution?
                               - Tone/voice expectations
4. Custom scoring criteria   (optional) Extra dimensions, e.g. "Did agent offer a coupon?",
                               "Was the return policy explained correctly?"
5. Number of conversations   default: 25
6. Status filter             default: resolved  (options: open, resolved, all)
7. Date range                (optional) e.g. "last 7 days", "April 1–10"
8. Attachment analysis       default: smart
                               smart = only customer-sent images/PDFs under 5MB
                               all   = all images/PDFs passing size filter
                               none  = skip all attachments
```

---

## Step 2 — Resolve Account and Inbox IDs

### API Reference

All API calls follow the spec in `limechat_crm_api_spec.md` in the workspace. Key points for this skill:
- Base URL: `https://app.limechat.ai/api/v1/accounts/{account_id}/`
- Auth header: `Authorization: Bearer {token}` + `x-app-platform-type: browser`
- Conversations paginate at 25/page — use `?page=N`
- Messages paginate via `?before={lowest_message_id}` — fetch deeper if a conversation returns exactly 20 messages (the default limit)
- For time-bounded audits, use `status_time_range={"from":"<ISO>","to":"<ISO>","id":2}` in the conversations query

### Token extraction (run once, reuse for all calls)

Navigate to `app.limechat.ai` if not already there, then:

```js
(async () => {
  const key = '@@auth0spajs@@::PZbW8BRgh3uJzF7mNgjtoBi4tELZJ9du::https://limechat.jp.auth0.com/api/v2/::openid profile email offline_access';
  const raw = localStorage.getItem(key);
  if (!raw) return { error: 'Not logged in — navigate to app.limechat.ai first' };
  const parsed = JSON.parse(raw);
  const token = parsed?.body?.access_token;
  const exp = parsed?.body?.expires_in;
  const expAt = Math.floor(Date.now()/1000) + exp;
  window.__lcToken = token;
  return { ok: true, expires_at: new Date(expAt * 1000).toISOString() };
})()
```

### Resolve account ID from name (if name given)

```js
(() => {
  const accounts = JSON.parse(localStorage.getItem('userAccounts') || '[]');
  const q = 'ACCOUNT_NAME_LOWER';
  const matches = accounts.filter(a => a.name?.toLowerCase().includes(q));
  return matches.length
    ? { matches: matches.map(a => ({ id: a.id, name: a.name })) }
    : { error: 'not found', sample: accounts.slice(0, 8).map(a => a.name) };
})()
```

If multiple matches, show them to the user and ask which account to use.

### Resolve inbox ID from name

```js
(async () => {
  const resp = await fetch('/api/v1/accounts/ACCOUNT_ID/inboxes', {
    headers: { accept: 'application/json', authorization: 'Bearer ' + window.__lcToken, 'x-app-platform-type': 'browser' }
  });
  const inboxes = (await resp.json())?.payload || [];
  const q = 'INBOX_NAME_LOWER';
  const matches = inboxes.filter(i => i.name?.toLowerCase().includes(q));
  return {
    matches: matches.map(i => ({ id: i.id, name: i.name, type: i.channel_type })),
    all: inboxes.map(i => ({ id: i.id, name: i.name, type: i.channel_type }))
  };
})()
```

If multiple matches, show them and ask. If zero matches, show `all` and ask.

**Confirm with user before proceeding:**
> "Found **Aqualogica** (account 8357) → **Aqualogica Support** inbox (33325, Channel::WebWidget). Fetching last 25 resolved conversations. Proceed?"

---

## Step 3 — Fetch Conversations

Use `sort_by=created_at` for resolved/all (most recently created), or `sort_by=activity` for open.
Add `status_time_range` to the query if the user specified a date range (JSON-encode it).

```js
(async () => {
  const N = N_CONVERSATIONS;
  const pages = Math.ceil(N / 25);
  let all = [];
  for (let p = 1; p <= pages; p++) {
    const r = await fetch(
      `/api/v1/accounts/ACCOUNT_ID/conversations?status=STATUS&assignee_type=all&page=${p}&sort_by=SORT_BY&oldest=false&inbox_id=INBOX_ID`,
      { headers: { accept: 'application/json', authorization: 'Bearer ' + window.__lcToken, 'x-app-platform-type': 'browser' } }
    );
    const d = await r.json();
    const payload = d?.data?.payload || [];
    all = all.concat(payload);
    if (payload.length < 25) break; // last page — stop early
  }
  window.__lcConvs = all.slice(0, N).map(c => ({
    id: c.id,
    contact: c.meta?.sender?.name || 'Unknown',
    assignee: c.meta?.assignee?.name || null,
    labels: c.labels || [],
    created_at: c.created_at,
    last_activity_at: c.last_activity_at,
    status: c.status
  }));
  return { fetched: window.__lcConvs.length, available: all.length, ids: window.__lcConvs.map(c => c.id) };
})()
```

If `fetched < requested`, inform the user: "Only N conversations available with these filters."

---

## Step 4 — Fetch Messages + Attachment Inventory

### 4a. Fetch messages in batches of 5

Run this script ceil(N/5) times, incrementing BATCH_START by 5 each time (0, 5, 10, …).

```js
(async () => {
  const ids = window.__lcConvs.map(c => c.id).slice(BATCH_START, BATCH_START + 5);
  const results = {};

  for (const id of ids) {
    let allMsgs = [];
    let beforeId = null;
    let page = 0;

    // Paginate messages: keep fetching older pages until < 20 returned
    while (page === 0 || (allMsgs.length > 0 && page < 10)) {
      const url = `/api/v1/accounts/ACCOUNT_ID/conversations/${id}/messages` +
                  (beforeId ? `?before=${beforeId}` : '');
      const r = await fetch(url, {
        headers: { accept: 'application/json', authorization: 'Bearer ' + window.__lcToken, 'x-app-platform-type': 'browser' }
      });
      const msgs = (await r.json())?.payload || [];
      if (msgs.length === 0) break;
      allMsgs = allMsgs.concat(msgs);
      if (msgs.length < 20) break; // got last page
      beforeId = Math.min(...msgs.map(m => m.id)); // lowest id = oldest in batch
      page++;
    }

    // Sort chronologically (API returns newest-first within each page)
    allMsgs.sort((a, b) => a.created_at - b.created_at);
    results[id] = allMsgs;
  }

  window.__lcMsgs = { ...(window.__lcMsgs || {}), ...results };
  return { total_fetched: Object.keys(window.__lcMsgs).length, batch_done: `${BATCH_START}–${BATCH_START + 5}` };
})()
```

### 4b. Build attachment inventory (run once after all batches complete)

```js
(() => {
  const inventory = {};
  for (const [convId, msgs] of Object.entries(window.__lcMsgs)) {
    const found = msgs
      .filter(m => m.attachments?.length > 0)
      .flatMap(m => m.attachments.map(a => ({
        conv_id: convId,
        message_id: m.id,
        message_type: m.message_type,        // 0=customer, 1=outgoing, 2=activity
        sender_type: m.sender?.type || null,  // contact | user | agent_bot | null
        message_preview: m.content?.substring(0, 60) || null,
        file_type: a.file_type,              // image | audio | video | file
        file_size_kb: a.file_size ? Math.round(a.file_size / 1024) : null,
        data_url: a.data_url
      })));
    if (found.length) inventory[convId] = found;
  }
  window.__lcAttachmentInventory = inventory;

  const flat = Object.values(inventory).flat();
  return {
    conversations_with_attachments: Object.keys(inventory).length,
    total: flat.length,
    by_type: flat.reduce((a, x) => { a[x.file_type] = (a[x.file_type]||0)+1; return a; }, {}),
    by_sender: flat.reduce((a, x) => { a[x.sender_type||'null'] = (a[x.sender_type||'null']||0)+1; return a; }, {})
  };
})()
```

### 4c. Apply attachment filter

Apply these rules to the inventory — no fetching yet:

| Sender type | File type | Size | Decision |
|---|---|---|---|
| `contact` | `image` | ≤ 5MB | ✅ Fetch — customer evidence |
| `contact` | `file` (PDF) | ≤ 5MB | ✅ Fetch — order docs, invoices |
| `user` (agent) | any | any | ⏭ Skip — usually catalog/banners |
| `agent_bot` | any | any | ⏭ Skip — always promotional |
| any | `video` or `audio` | any | ⏭ Skip — cannot process |
| any | any | > 5MB | ⏭ Skip — bandwidth guard |

Override: if user selected `attachment_analysis=none`, skip all. If `all`, skip only video/audio and >5MB.

**Hard caps regardless of setting:** max 3 attachments per conversation, max 15 total across the full run. If a conversation exceeds 3, prioritize customer-sent ones.

Report to user:
> "Found 12 attachments across 7 conversations (8 images, 3 PDFs, 1 video). After filtering: 9 will be analyzed (8 customer images, 1 PDF). Fetching now…"

For each attachment that passes:
- **Image**: Navigate to `data_url` via Chrome MCP, describe in 1-2 sentences
- **PDF**: Use the PDF skill to extract text summary
- Store result as: `{ conv_id, message_id, description: "..." }`

---

## Step 5 — Preprocess Transcripts

For each conversation, build a clean role-labeled transcript with timestamps AND compute time metrics. Do this in memory — no JS execution needed.

### Message routing rules

| `message_type` | `sender.type` | `content_type` | Label |
|---|---|---|---|
| 0 | `contact` | `text` or `null` | `[CUSTOMER]` |
| 0 | `contact` | `interactive_reply` | `[CUSTOMER]` ← button tap — see rendering below |
| 1 | `agent_bot` | any | `[BOT]` |
| 1 | `user` | any | `[AGENT: {sender.name}]` |
| 1 | `null` | `wait_time` | `[SYSTEM: queue]` |
| 1 | `null` | `input_csat` | `[CSAT PROMPT]` |
| 1 | `null` | `text` or `null` | `[AGENT]` |
| 2 | — | — | `[ACTIVITY]` |

### Format each line

```
[HH:MM] [LABEL] {content}
```

Use `created_at` (Unix timestamp) to derive `HH:MM` in the account's local timezone (IST = UTC+5:30).

### Special content rendering

- **`interactive_reply`**: Render as: `[CUSTOMER] "{content}" ← tapped from: "{parent_message_content}"`. This shows the customer's selection alongside the bot question it answered, giving the auditor full context without needing to cross-reference the prior `input_select` message.
- **`input_select`**: Append on next line: `  ↳ Options: {items.map(i=>i.title).join(' | ')}`
- **`input_csat`**: Append `\n  ↳ Customer rated: {rating}/{csat_scale}, Satisfied: {is_satisfied}` if submitted; else `\n  ↳ No response`
- **Message with attachments**: If the attachment was analyzed, append `\n  ↳ [IMAGE: {description}]` or `[PDF: {summary}]`. If skipped: `\n  ↳ [VIDEO: skipped]` or `[FILE: skipped]`
- **Message with both content AND attachment**: Render content first, then attachment on next line
- **Very long messages** (>300 chars): Keep full content — do not truncate; the auditor needs complete information

### Compute time metrics (from message timestamps)

Extract from the sorted messages array:

```
first_customer_ts  = created_at of first message where message_type=0
first_response_ts  = created_at of first message where message_type=1 AND sender.type IN [user, agent_bot]
resolution_ts      = created_at of first [ACTIVITY] message whose content contains "marked resolved"
last_message_ts    = created_at of last message in conversation

first_response_seconds     = first_response_ts - first_customer_ts  (null if no response)
total_duration_seconds     = last_message_ts - first_customer_ts
time_to_resolution_seconds = resolution_ts - first_customer_ts  (null if not resolved)
```

These go into `time_metrics` and are passed to the audit prompt as pre-computed values.

### Example transcript

```
[09:15] [CUSTOMER] Hi, I need help with my order
[09:15] [SYSTEM: queue] Our agent will connect with you soon. Queue Position: 2 (~12 min)
[09:19] [ACTIVITY] Ticket assigned to Garima by System
[09:19] [AGENT: Garima] Welcome to Aqualogica! My name is Garima, I'm glad to assist you.
[09:19] [CUSTOMER] What is my refund status as discussed earlier
  ↳ [IMAGE: customer screenshot showing order #711003 confirmation email, dated Jan 15]
[09:20] [AGENT: Garima] No worries, let me check and get back to you.
[09:21] [AGENT: Garima] I have initiated the refund of Rs 664.05 to your same source account.
[09:21] [AGENT: Garima] The refund will be reflected within 5-7 working days.
[09:21] [ACTIVITY] Garima set Order ID to 711003097823
[09:21] [ACTIVITY] Garima added paymentrefundrelated
[09:22] [CSAT PROMPT] Your feedback matters! Please rate your chat with our agent.
  ↳ Customer rated: 4/5, Satisfied: true
[09:22] [ACTIVITY] Ticket was marked resolved by Garima
```

---

## Step 6 — Audit Each Conversation

For each conversation, reason through the full transcript carefully and produce a structured audit JSON. Every finding MUST be traceable to a specific moment — quote the transcript line. Do NOT hallucinate scores or infer events that aren't in the transcript.

### Audit prompt

```
You are a world-class conversational AI auditor. You have deep expertise in e-commerce customer support, bot quality, and agent coaching. You are rigorous and evidence-based — every score you give must be justified by a specific moment in the transcript.

ACCOUNT: {account_name}

USE CASE & SOP:
{use_case_description}
(This defines what "good" looks like. Score against this, not against a generic ideal.)

CONVERSATION #{conv_id}
Contact: {contact_name} | Assignee: {assignee} | Labels: {labels}
Date: {date}

TIME METRICS (pre-computed):
- First response time: {first_response_seconds}s
- Total conversation duration: {total_duration_seconds}s
- Time to resolution: {time_to_resolution_seconds}s

TRANSCRIPT:
{formatted_transcript}

---

Audit rigorously. High scores (4-5) must be genuinely earned. Score 3 is "adequate but forgettable". 
Return ONLY a valid JSON object with this exact structure — no markdown, no commentary outside the JSON:

{
  "conv_id": "{id}",
  "contact": "{name}",
  "date": "{date}",
  "labels": [...],

  "summary": "1-2 sentences: what the customer wanted, what happened, outcome",

  "contact_reason": "specific intent (e.g. 'Refund not received', 'Order cancellation request', 'Wrong product delivered')",

  "is_repeat_contact": true|false,
  "repeat_contact_evidence": "quote from transcript showing this is a follow-up, or null",

  "time_metrics": {
    "first_response_seconds": {value},
    "total_duration_seconds": {value},
    "time_to_resolution_seconds": {value},
    "first_response_rating": "excellent (<30s) | good (30s–2min) | slow (2–5min) | poor (>5min) | n/a"
  },

  "resolution": {
    "status": "resolved | partially_resolved | unresolved | wrong_resolution",
    "score": 1-5,
    "note": "what was or wasn't resolved and why — cite transcript"
  },

  "escalation": {
    "occurred": true|false,
    "type": "bot_to_human | human_to_human | none",
    "appropriate": true|false|"n/a",
    "note": "why the escalation was or wasn't appropriate — cite transcript moment"
  },

  "efficiency": {
    "score": 1-5,
    "unnecessary_exchanges": 0,
    "loop_types": ["bot repeated same prompt", "customer asked same thing twice", "agent said 'let me check' N times"],
    "note": "specific friction points with transcript evidence"
  },

  "bot": {
    "involved": true|false,
    "query_in_scope": true|false|"n/a",
    "outcome": "self_served | appropriate_handoff | inappropriate_handoff | bot_failed_no_handoff | n/a",
    "intent_recognition": "accurate | partial | failed | n/a",
    "failure_points": ["quote the exact transcript moment where bot failed"]
  },

  "agent": {
    "involved": true|false,
    "name": "{name or null}",
    "score": 1-5,
    "tone": "empathetic | professional | neutral | cold | inappropriate",
    "information_accuracy": "accurate | inaccurate | unverifiable",
    "response_quality": "concise | verbose | vague | scripted_appropriately",
    "sop_adherence": {
      "score": 1-5,
      "greeting_followed": true|false|"n/a",
      "verification_done": true|false|"n/a",
      "closing_script_used": true|false|"n/a",
      "labels_set_correctly": true|false|"n/a",
      "note": "specific SOP deviations — cite transcript"
    },
    "failure_points": ["quote the exact transcript moment where agent underperformed"]
  },

  "customer_experience": {
    "sentiment_start": "positive | neutral | frustrated | angry",
    "sentiment_end": "positive | neutral | satisfied | frustrated | angry",
    "trajectory": "improved | stable | worsened",
    "csat_score": null|number,
    "csat_scale": null|number,
    "csat_vs_trajectory_aligned": true|false|"n/a"
  },

  "use_case_fit": {
    "score": 1-5,
    "query_matched_designed_scope": true|false,
    "handling_matched_expected_flow": true|false,
    "gap": "specific deviation from expected flow, or null"
  },

  "top_issues": [
    "Issue 1: specific, actionable, with transcript evidence",
    "Issue 2: ..."
  ],
  "top_wins": [
    "Win 1: what was genuinely done well — cite transcript",
    "..."
  ],
  "priority_fix": "The single highest-impact change for this specific conversation. Be concrete and actionable.",

  "overall_score": number
}
```

**Custom criteria**: If the user provided custom scoring criteria in Step 1, add a `custom_scores` section to the JSON after `use_case_fit`:

```json
"custom_scores": {
  "{criterion_name}": {
    "score": 1-5,
    "result": true|false|"partial",
    "note": "evidence from transcript"
  }
}
```

Add one entry per criterion provided.

**Overall score weighting guide (out of 10):**
- Resolution quality (status + accuracy): 35% → contributes 0–3.5 pts
- Customer experience (trajectory + CSAT): 25% → contributes 0–2.5 pts
- Bot/Agent performance (higher of the two, or combined if both involved): 25% → contributes 0–2.5 pts
- Efficiency (frictionless execution): 15% → contributes 0–1.5 pts

Score 8–10 = excellent, 6–7 = good, 4–5 = needs improvement, 1–3 = poor/harmful

**Score rubric:**
- Resolution: 1=wrong or no resolution, 2=resolved wrong problem, 3=partially resolved, 4=resolved with minor gaps, 5=completely and correctly resolved
- Efficiency: 1=severe loops and confusion, 2=significant friction, 3=some waste, 4=mostly direct, 5=frictionless
- Bot/Agent: 1=actively harmful, 2=poor, 3=adequate, 4=good, 5=excellent
- Use-case fit: 1=completely off-brief, 3=partial alignment, 5=exactly follows designed flow
- SOP adherence: 1=ignored SOP entirely, 3=followed most steps, 5=perfect execution

---

## Step 7 — Aggregate Insights

After ALL conversations are audited and all JSON objects collected, compute the following analytically (use the actual values — do not estimate):

```
AUDITED CONVERSATIONS: {N}
AUDIT RESULTS: {all audit JSON objects as array}
```

Produce a structured aggregate report:

**1. Score Summary**
Compute averages (exclude nulls/n/a):
- Average overall score
- Average resolution score
- Average efficiency score  
- Average bot score (bot-involved conversations only)
- Average agent score (agent-involved conversations only)
- Average SOP adherence score
- Average use-case fit score
- CSAT average and response rate (% conversations with submitted CSAT)
- Bot containment rate: % of bot-involved conversations with outcome=self_served
- Bot appropriate-handoff rate: % with outcome=appropriate_handoff
- Escalation rate: % conversations where escalation.occurred=true
- Repeat contact rate: % where is_repeat_contact=true

**2. Time Benchmarks**
- Average first response time
- Average total duration
- Average time to resolution
- % conversations meeting each first_response_rating tier

**3. Contact Reason Distribution**
Top reasons by frequency (group similar ones), with count and % of total.

**4. Resolution Breakdown**
Count by status: resolved / partially_resolved / unresolved / wrong_resolution

**5. Top Failure Patterns**
3–5 recurring issues. For each: description, count of affected conversations, root cause hypothesis, example transcript quote.

**6. Top Wins**
2–3 things consistently done well across conversations, with frequency.

**7. Priority Recommendations**
3–5 ranked by estimated impact. Each: what to fix, why it matters, which conversations are affected.

**8. Red Flags**
Conversations with overall_score ≤ 4: conv_id, score, one-line reason.

**9. Information Accuracy Issues**
Conversations where agent.information_accuracy = "inaccurate": conv_id, what was wrong, correct information if inferrable.

---

## Step 8 — Export to XLSX

Read the XLSX skill at `/var/folders/.../skills/xlsx/SKILL.md` before generating the file.

### Sheet 1: "Conversations"

One row per conversation. Columns in order:

| Conv ID | Contact | Date | Labels | Contact Reason | Repeat Contact | Resolution Status | Resolution Score | Efficiency Score | Unnecessary Exchanges | Bot Involved | Bot In-Scope | Bot Outcome | Agent Name | Agent Score | Agent Tone | Info Accuracy | SOP Score | Sentiment Start | Sentiment End | Trajectory | CSAT | First Response (s) | Duration (s) | Use-Case Fit | Overall Score | Issue 1 | Issue 2 | Priority Fix |

- `Labels`: join with comma
- `Repeat Contact`: TRUE/FALSE
- `Issue 1`, `Issue 2`: split `top_issues[0]` and `top_issues[1]` into separate columns
- Conditional formatting:
  - Overall Score ≤ 4 → red fill
  - Overall Score ≥ 8 → green fill
  - Resolution Status = "wrong_resolution" or "unresolved" → red text
  - Repeat Contact = TRUE → orange fill
- Freeze row 1, auto-fit column widths

### Sheet 2: "Summary"

Structured sections with tables (not prose):

1. **Overview** — metrics table (Metric | Value | Benchmark)
2. **Score Averages** — table of all average scores
3. **Time Benchmarks** — table
4. **Contact Reason Distribution** — table (Reason | Count | %)
5. **Resolution Breakdown** — table
6. **Failure Patterns** — table (Pattern | Count | Root Cause | Example Quote)
7. **Wins** — table
8. **Priority Recommendations** — numbered table (Rank | Recommendation | Why | Affected Convs)
9. **Red Flags** — table (Conv ID | Score | Reason)
10. **Info Accuracy Issues** — table (Conv ID | Issue | Correct Info)

### Filename
`audit_{account_name}_{inbox_name}_{YYYY-MM-DD}.xlsx`
Save to the workspace folder.

---

## Error Handling

- **Token expired**: Re-run token extraction. If still failing, ask user to reload `app.limechat.ai`.
- **Multiple inbox matches**: Show all matches, ask user to pick.
- **0 conversations returned**: Try `status=all` or remove date range filter.
- **Message fetch returns exactly 20**: Paginate deeper with `?before={lowest_id}` — already handled in Step 4 loop.
- **Message fetch fails for a conversation**: Skip it, flag in output as "messages unavailable".
- **Conversation has 0 non-activity messages**: Flag as "system-only" — exclude from scoring, note in summary.
- **Attachment URL fails to load**: Note as `[IMAGE: failed to load]` in transcript, skip scoring.

---

## Output Checklist

Before finishing, verify:
- [ ] All N conversations have a corresponding audit JSON
- [ ] No scores are fabricated — every finding cites a transcript line
- [ ] Time metrics are computed, not estimated
- [ ] Attachment inventory was reported and user confirmed filter settings
- [ ] XLSX Sheet 1 has one row per conversation, all columns populated
- [ ] XLSX Sheet 2 has all 10 summary sections
- [ ] Red flags section is complete
- [ ] File saved to workspace as `audit_{account}_{inbox}_{date}.xlsx`
