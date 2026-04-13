---
name: whatsapp-dm-summary
description: >
  WhatsApp daily digest via the self-hosted WAHA API. Use this skill EVERY TIME
  the user wants to catch up on WhatsApp messages, check DMs, scan WhatsApp activity,
  or says anything like "what happened on WhatsApp", "any WhatsApp messages?",
  "WhatsApp summary", "check my DMs", "WhatsApp digest", "who messaged me on WhatsApp",
  "run the WhatsApp scan", "any important WhatsApp messages?", "catch me up on WhatsApp",
  "WhatsApp daily summary", "what's happening in my WhatsApp groups", or "summarise my
  WhatsApp groups". Reads all personal DMs AND group chats from the last 24h, presents
  them in two separate sections, flags messages needing replies, and posts to Slack DM.
---

## WhatsApp Summary (DMs + Groups)

Scan all WhatsApp activity via the self-hosted WAHA API and compile a focused digest
with two sections: personal DMs and group chats.
The goal: quickly show who messaged, what was discussed, and what needs a reply.

---

## Configuration

WAHA API details are set during setup (via whatsapp-setup skill):
- **Base URL:** `http://localhost:3000`
- **API Key Header:** `X-Api-Key: $WAHA_API_KEY`
- **Session name:** `default`

Read `references/api-reference.md` for full endpoint documentation.

---

## Step 1 — Verify WAHA is running

Use Desktop Commander:
```bash
curl -s -H "X-Api-Key: $WAHA_API_KEY" http://localhost:3000/api/sessions
```

If status is `WORKING`, proceed. If WAHA is down or session not working, report
the issue clearly and suggest running whatsapp-setup to reconnect.

---

## Step 2 — Determine time window

Default: last **24 hours**. If the user specifies a different window ("last 2 days",
"since Monday", "this morning"), adjust accordingly.

Calculate the cutoff timestamp as Unix epoch seconds.

---

## Step 3 — Fetch all chats

Use Desktop Commander:
```bash
curl -s -H "X-Api-Key: $WAHA_API_KEY" "http://localhost:3000/api/default/chats?limit=100"
```

Split results into two buckets:

**DMs** — `id` ends with `@c.us` or `@s.whatsapp.net`
**Groups** — `id` ends with `@g.us`

**Exclude entirely**: `@broadcast`, `@newsletter`, `status@broadcast`

From each bucket, keep only chats with `timestamp`/`t` within the time window.

---

## Step 4 — Fetch messages from each active chat

For each active DM and group, use Desktop Commander:
```bash
curl -s -H "X-Api-Key: $WAHA_API_KEY" \
  "http://localhost:3000/api/default/chats/<chatId>/messages?limit=50"
```

Run up to 8 fetches in parallel (DMs + groups together) to save time.

For each message, extract:
- **from**: sender ID / `participant` field (for groups, this identifies who sent it)
- **body**: message text content
- **timestamp**: when sent
- **hasMedia**: whether it has an attachment
- **type**: message type (chat, image, document, video, audio, etc.)

Filter to only messages within the time window.

---

## Step 5 — Build the digest

### Section A: Personal DMs

Group messages by contact. For each conversation:

1. **Contact name**: Use `pushName` or `name` from the chat object. Fall back to phone number.
2. **Summary**: 2-3 sentence summary covering both sides of the conversation.
3. **Needs reply**: Flag YES if the last message is FROM the contact (not the user)
   and was sent more than 1 hour ago.
4. **Message count** and **last activity** timestamp.

Sort: needs-reply first, then by message count descending.

### Section B: WhatsApp Groups

For each active group:

1. **Group name**: Use the `name` field from the chat object.
2. **Summary**: 3-4 sentence summary of what was discussed. Highlight key decisions,
   action items, or important announcements if any.
3. **Active participants**: List who contributed (use `pushName` from messages).
4. **Message count** and **last activity** timestamp.
5. **Needs attention**: Flag YES if the user was @mentioned or if the last message
   appears to be directed at them.

Sort: needs-attention first, then by message count descending.

---

## Step 6 — Post to Slack DM

Send the digest as a **direct message to Aniket Bajpai** (Slack user ID: `USXA2S8E7`) using
the Slack `slack_send_message` tool with `channel_id: "USXA2S8E7"`.

Do NOT post to a public channel. This is a personal digest — DM only.

Format:
```
📱 *WhatsApp Summary* — {date}

━━━━━━━━━━━━━━━━━━━━━━━━
👤 *Personal DMs* — {dm_count} active | {needs_reply_count} awaiting reply
━━━━━━━━━━━━━━━━━━━━━━━━

🔴 *Needs Reply*
• *{Contact Name}* — {summary} _{time since last msg}_

💬 *Other DMs*
• *{Contact Name}* — {summary} ({count} msgs)

━━━━━━━━━━━━━━━━━━━━━━━━
👥 *Groups* — {group_count} active
━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ *Needs Attention* (mentioned/tagged)
• *{Group Name}* — {summary} | Active: {participants}

💬 *Other Groups*
• *{Group Name}* — {summary} ({count} msgs)

_Scanned last {window} via WAHA API._
```

If no activity at all:
```
📱 *WhatsApp Summary* — {date}
No new activity in the last {window}. Inbox zero! ✅
```

---

## Step 7 — Respond in chat

Always provide the summary directly in the conversation too, so the user sees
results immediately without switching apps.

---

## Error handling

- WAHA not running → suggest `docker start waha`
- Session not WORKING → suggest re-scanning QR via whatsapp-setup
- API errors on specific chats → skip them, note in digest
- Always post what you have, even if partial
