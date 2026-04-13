# WAHA API Reference

Quick reference for the WAHA endpoints used by the WhatsApp DM Summary skill.

## Authentication

All requests require the header:
```
X-Api-Key: <your-api-key>
```

The API key is set via the `WHATSAPP_API_KEY` environment variable when starting the Docker container.

## Base URL

```
http://localhost:3000
```

## Endpoints

### List Sessions
```
GET /api/sessions
```
Returns array of sessions with status, config, and linked WhatsApp identity.

### Get Chats
```
GET /api/default/chats?limit=100
```
Returns all chats. Each chat has:
- `id` — chat identifier (`<number>@c.us` for DMs, `<id>@g.us` for groups)
- `name` — contact or group name
- `timestamp` — last activity (Unix seconds)
- `unreadCount` — number of unread messages

### Get Messages for a Chat
```
GET /api/default/chats/<chatId>/messages?limit=50
```
Returns messages in reverse chronological order. Each message has:
- `id` — message identifier
- `body` — text content
- `from` — sender ID
- `to` — recipient ID
- `timestamp` — Unix seconds
- `fromMe` — boolean, true if sent by the authenticated user
- `hasMedia` — boolean
- `type` — "chat", "image", "document", "video", "audio", "sticker", etc.

### Send Text Message
```
POST /api/sendText
Content-Type: application/json

{
  "chatId": "<number>@c.us",
  "text": "message content",
  "session": "default"
}
```

### Send File/Media
```
POST /api/sendFile
Content-Type: application/json

{
  "chatId": "<number>@c.us",
  "file": {"url": "https://example.com/file.pdf"},
  "caption": "optional caption",
  "session": "default"
}
```

### Get QR Code
```
GET /api/default/auth/qr
Accept: image/png
```
Returns QR code as PNG image. Only works when session status is `SCAN_QR_CODE`.

### Start Session
```
POST /api/sessions/start
Content-Type: application/json

{
  "name": "default",
  "config": {
    "webhooks": [
      {
        "url": "http://host.docker.internal:3001/webhook",
        "events": ["message", "message.ack", "session.status"]
      }
    ]
  }
}
```

### Stop Session
```
POST /api/sessions/stop
Content-Type: application/json

{"name": "default"}
```

## Chat ID Formats

| Type | Format | Example |
|------|--------|---------|
| Individual DM | `<country><number>@c.us` | `919876543210@c.us` |
| Group | `<id>@g.us` | `120363123456789@g.us` |
| Broadcast | `status@broadcast` | `status@broadcast` |
| Newsletter | `<id>@newsletter` | — |

## Session Statuses

| Status | Meaning |
|--------|---------|
| `STARTING` | Session initializing |
| `SCAN_QR_CODE` | Waiting for QR scan |
| `WORKING` | Connected and operational |
| `FAILED` | Connection failed (restart needed) |
| `STOPPED` | Manually stopped |
