---
name: whatsapp-setup
description: >
  Set up a self-hosted WhatsApp API using WAHA and Docker. Use this skill when
  the user says "set up WhatsApp", "install WAHA", "connect my WhatsApp",
  "link WhatsApp to Claude", "set up WhatsApp API", "configure WhatsApp",
  "I want to send WhatsApp messages", "get WhatsApp working", or any variation
  of wanting to install and connect a self-hosted WhatsApp API. Also trigger when
  the user says "reconnect WhatsApp", "re-link WhatsApp", "WhatsApp is disconnected",
  "scan QR code", or "WAHA is down" — these indicate a reconnection flow rather
  than fresh install.
---

## WhatsApp Setup via WAHA

Walk the user through installing and connecting a self-hosted WhatsApp API using
WAHA (WhatsApp HTTP API) running in Docker.

---

## Detect setup state

Before starting, check what's already installed. Use Desktop Commander to run:

```bash
docker --version 2>&1
docker ps --filter name=waha 2>&1
curl -s -H "X-Api-Key: $WAHA_API_KEY" http://localhost:3000/api/sessions 2>&1
```

Based on results, skip to the relevant step:
- No Docker → Start at Step 1
- Docker but no WAHA container → Start at Step 2
- WAHA container exists but stopped → `docker start waha`, then Step 4
- WAHA running but no session → Start at Step 4
- WAHA running, session WORKING → Already connected! Tell the user.
- WAHA running, session SCAN_QR_CODE or FAILED → Start at Step 5

---

## Step 1 — Install Docker Desktop

Check for Homebrew first:
```bash
which brew
```

If available:
```bash
brew install --cask docker
```

This downloads ~700MB. Run it in the background and check periodically:
```bash
nohup brew install --cask docker > /tmp/docker_install.log 2>&1 &
```

After install, launch Docker Desktop:
```bash
open /Applications/Docker.app
```

Wait for the Docker engine to start (poll every 10 seconds):
```bash
docker info > /dev/null 2>&1 && echo "READY" || echo "NOT READY"
```

---

## Step 2 — Pull the WAHA Docker image

Detect architecture first:
```bash
uname -m
```

- `arm64` (Apple Silicon) → use `devlikeapro/waha:arm`
- `x86_64` (Intel) → use `devlikeapro/waha:latest`

Pull in background:
```bash
docker pull devlikeapro/waha:arm > /tmp/waha_pull.log 2>&1 &
```

---

## Step 3 — Start the WAHA container

Ask the user to choose an API key, or generate one. Default to a random 16-char string.

```bash
docker run -d --name waha -p 3000:3000/tcp \
  -e "WHATSAPP_API_KEY=<chosen-api-key>" \
  -e "WAHA_DASHBOARD_ENABLED=true" \
  -v waha_sessions:/app/.sessions \
  devlikeapro/waha:<tag>
```

Verify it's up:
```bash
curl -s -H "X-Api-Key: <api-key>" http://localhost:3000/api/sessions
```

Expected: `[]` (empty sessions list) or a 200 response.

---

## Step 4 — Create and start a WhatsApp session

```bash
curl -s -X POST http://localhost:3000/api/sessions/start \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: <api-key>" \
  -d '{"name": "default"}'
```

Wait 10-15 seconds for the session to reach `SCAN_QR_CODE` status.

---

## Step 5 — QR Code scan

Fetch the QR code as a PNG image and open it for the user:
```bash
curl -s -H "X-Api-Key: <api-key>" "http://localhost:3000/api/default/auth/qr" \
  -H "Accept: image/png" --output /tmp/waha_qr.png && open /tmp/waha_qr.png
```

Tell the user: "QR code is on your screen. Open WhatsApp → Settings → Linked Devices → Link a Device and scan it. You have about 20 seconds."

If the QR expires (session moves to FAILED), restart the session and get a fresh QR:
```bash
curl -s -X POST http://localhost:3000/api/sessions/stop \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: <api-key>" \
  -d '{"name": "default"}'
# wait 3 seconds
curl -s -X POST http://localhost:3000/api/sessions/start \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: <api-key>" \
  -d '{"name": "default"}'
# wait 10-12 seconds, then fetch QR again
```

---

## Step 6 — Verify connection

```bash
curl -s -H "X-Api-Key: <api-key>" http://localhost:3000/api/sessions
```

Should show `"status":"WORKING"` and `"me"` with the user's WhatsApp ID and name.

---

## Step 7 — Send a test message

Ask the user for a phone number to test with. Send:
```bash
curl -s -X POST http://localhost:3000/api/sendText \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: <api-key>" \
  -d '{"chatId": "<number>@c.us", "text": "WhatsApp API connected! 🟢", "session": "default"}'
```

Confirm delivery by checking the response for a valid message ID.

---

## Post-setup recommendations

Tell the user:
1. **Auto-start Docker**: Docker Desktop → Settings → General → "Start Docker Desktop when you sign in"
2. **Auto-restart container**: `docker update --restart unless-stopped waha`
3. **Re-linking**: If WhatsApp disconnects, just say "reconnect WhatsApp" and this skill will handle the QR flow
