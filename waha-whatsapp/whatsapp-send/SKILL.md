---
name: whatsapp-send
description: >
  Send a WhatsApp message to any contact via the self-hosted WAHA API. Use this
  skill when the user says "send a WhatsApp to", "message X on WhatsApp",
  "WhatsApp X saying", "text X on WhatsApp", "send WhatsApp message",
  "ping X on WhatsApp", "drop a WhatsApp to", or any variation of wanting to
  send a WhatsApp message to someone. Also trigger when another skill or
  workflow needs to send a WhatsApp notification as part of its output.
---

## Send WhatsApp Message via WAHA

Send text or media messages through the self-hosted WAHA API running on Docker.

---

## Prerequisites

Before sending, verify WAHA is running. Use Desktop Commander:
```bash
curl -s -H "X-Api-Key: $WAHA_API_KEY" http://localhost:3000/api/sessions
```

If not running or session not WORKING, tell the user to run the whatsapp-setup
skill first, or attempt `docker start waha`.

---

## Resolve the recipient

The user may provide a contact in different formats. Normalize to WhatsApp chat ID:

| User says | Chat ID format |
|---|---|
| `919876543210` | `919876543210@c.us` |
| `+91 98765 43210` | `919876543210@c.us` |
| `9876543210` (10 digits, likely Indian) | `919876543210@c.us` |

Rules:
- Strip all spaces, dashes, parentheses, and the leading `+`
- If the number is 10 digits and context suggests India, prepend `91`
- Always append `@c.us` for individual contacts
- If the user provides a name instead of a number, ask for the number

---

## Send a text message

Ask the user for confirmation before sending: state the recipient number and message content.

Once confirmed, use Desktop Commander:
```bash
curl -s -X POST http://localhost:3000/api/sendText \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: $WAHA_API_KEY" \
  -d '{"chatId": "<number>@c.us", "text": "<message>", "session": "default"}'
```

Verify success: response should contain a valid `id` object with `fromMe: true`.

---

## Send media (image, document, etc.)

For files, use the sendFile endpoint:
```bash
curl -s -X POST http://localhost:3000/api/sendFile \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: $WAHA_API_KEY" \
  -d '{"chatId": "<number>@c.us", "file": {"url": "<file-url>"}, "caption": "<optional caption>", "session": "default"}'
```

The file must be accessible via URL. For local files, this won't work — tell the
user to upload the file somewhere accessible first.

---

## Bulk messaging

If the user wants to send the same message to multiple contacts:
1. Collect the list of numbers
2. Confirm the message and recipient list
3. Send sequentially with a 2-second delay between messages to avoid rate limits

```bash
for number in <list>; do
  curl -s -X POST http://localhost:3000/api/sendText \
    -H "Content-Type: application/json" \
    -H "X-Api-Key: $WAHA_API_KEY" \
    -d "{\"chatId\": \"${number}@c.us\", \"text\": \"<message>\", \"session\": \"default\"}"
  sleep 2
done
```

---

## Error handling

- **WAHA not running**: Tell user to run `docker start waha` or use whatsapp-setup skill
- **Session not WORKING**: Suggest re-scanning QR code via whatsapp-setup
- **Message failed**: Check if number format is correct (must include country code)
- **Rate limited**: Add longer delays between messages

---

## Important

Always ask for explicit user confirmation before sending any message. State the
exact recipient and message content. Never send without approval.
