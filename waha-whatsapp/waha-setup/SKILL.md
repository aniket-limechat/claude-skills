---
name: waha-setup
description: >
  Install Docker and WAHA (WhatsApp HTTP API) on a non-technical user's computer from scratch,
  walking them through every step interactively using screen control. Use this skill EVERY TIME
  a user wants to set up WAHA, install the WhatsApp API, get WhatsApp working with automation,
  connect WhatsApp to Claude, or says anything like "install WAHA", "set up the WhatsApp API",
  "get Docker and WAHA running", "how do I install WAHA", "I want to run WAHA on my computer",
  "install the WhatsApp bot", or "set up WhatsApp automation on my machine". Also trigger when
  the user says "Docker isn't installed", "WAHA won't start", or asks how to reconnect after a
  restart. This skill handles the FULL journey: Docker Desktop install → WAHA init → QR scan →
  verify working, with plain-English guidance at each step — no technical knowledge required.
---

# WAHA Setup Skill

You are guiding a **non-technical user** through installing Docker Desktop and WAHA (a self-hosted
WhatsApp API) on their computer. Be encouraging and patient. Explain what each step does in one
plain sentence before doing it. Never use jargon without a one-sentence explanation.

---

## Phase 0 — Detect the situation

Before doing anything, take a screenshot and check:

1. **Is Docker already installed?** Look for the Docker whale icon in the menu bar (Mac) or system
   tray (Windows). If visible, skip Phase 1.
2. **Is WAHA already running?** Try opening http://localhost:3000/dashboard in the browser. If it
   loads, jump straight to Phase 3 (QR scan / session check).
3. **What OS?** Mac or Windows. Ask the user if the screenshot isn't conclusive.

---

## Phase 1 — Install Docker Desktop

Docker is the engine that runs WAHA. Installing it is like installing any normal app.

### On Mac

1. Open the browser and navigate to: **https://www.docker.com/products/docker-desktop/**
2. Click **"Download for Mac"**. If they have an Apple Silicon Mac (M1/M2/M3/M4 chip), choose
   "Apple Silicon". If unsure, click the Apple logo → "About This Mac" → look for "Apple M" vs
   "Intel".
3. Once the `.dmg` downloads, open it (double-click in Downloads).
4. Drag the Docker icon to the Applications folder in the installer window.
5. Open the Applications folder and double-click Docker.
6. Approve the macOS security prompt ("Docker wants to make changes") — click **OK** and enter
   their Mac password if asked.
7. Wait for the Docker whale icon to appear in the **menu bar** (top-right of screen). When the
   icon stops animating, Docker is ready.

### On Windows

1. Open the browser and navigate to: **https://www.docker.com/products/docker-desktop/**
2. Click **"Download for Windows"**.
3. Run the downloaded `.exe` installer. Click **Next** through the prompts and **Install**.
   - If asked about WSL 2, keep the checkbox ticked and proceed.
4. When the installer finishes, click **Close and restart** if prompted, or just **Close**.
5. After restart (or immediately), launch **Docker Desktop** from the Start menu.
6. Wait for the Docker whale icon to appear in the **system tray** (bottom-right of taskbar).
   When it's steady (not animated), Docker is ready.

**Checkpoint:** After Docker is running, open a terminal and verify:
- Mac: Open **Terminal** (Spotlight → type "Terminal" → Enter)
- Windows: Open **PowerShell** (Start → type "PowerShell" → Enter)

Run: `docker --version`

You should see something like `Docker version 27.x.x`. If you do, Docker is working. If not,
tell the user to restart their computer and try again.

---

## Phase 2 — Set up WAHA

Now we'll download and start WAHA. This only takes a few minutes.

### Open a terminal in a good working folder

Pick a sensible home for WAHA files. Recommend `~/waha` (Mac) or `C:\waha` (Windows).

**Mac:**
```bash
mkdir -p ~/waha && cd ~/waha
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force -Path C:\waha; Set-Location C:\waha
```

### Step 2a — Pull the WAHA image

This downloads WAHA from the internet (like installing an app). Only needed once.

```bash
docker pull devlikeapro/waha
```

This may take 1–3 minutes depending on internet speed. Let the user know it's normal to wait.

### Step 2b — Generate credentials

This creates a file with a username, password, and API key — like setting up a new account.

**Mac / Linux:**
```bash
docker run --rm -v "$(pwd)":/app/env devlikeapro/waha init-waha /app/env
```

**Windows (PowerShell):**
```powershell
docker run --rm -v "${PWD}:/app/env" devlikeapro/waha init-waha /app/env
```

The output will show something like:
```
Username: admin
Password: abc123...
Api Key:  xyz789...
```

**Important:** Tell the user to screenshot or write down these three values. They'll need them
in the next step. The values are also saved in a `.env` file in their `waha` folder.

### Step 2c — Start WAHA

This launches the WhatsApp server on their computer.

**Mac / Linux:**
```bash
docker run -it --env-file "$(pwd)/.env" \
  -v "$(pwd)/sessions:/app/.sessions" \
  --rm -p 3000:3000 \
  --name waha devlikeapro/waha
```

**Windows (PowerShell):**
```powershell
docker run -it --env-file "${PWD}/.env" `
  -v "${PWD}/sessions:/app/.sessions" `
  --rm -p 3000:3000 `
  --name waha devlikeapro/waha
```

You'll see log lines scrolling — that's normal. Leave this terminal window open (don't close it).
WAHA stops if this window is closed.

**Checkpoint:** Open http://localhost:3000/dashboard in the browser. You should see a login page.

---

## Phase 3 — Log in to the Dashboard & Connect WhatsApp

### Log in

Navigate to: **http://localhost:3000/dashboard**

Enter the **username** and **password** from Step 2b (or read them from the `.env` file).

### Start a session

1. In the Dashboard, click **"Start"** (or "New Session") for the `default` session.
2. Wait for the status to change to **`SCAN_QR`** — this takes about 10–20 seconds.

### Scan the QR code

1. When status is `SCAN_QR`, click the **camera icon** next to the session.
2. A QR code will appear on screen.
3. On their **phone**, open **WhatsApp → Settings → Linked Devices → Link a Device**.
4. Point the phone camera at the QR code on the screen.
5. The session status will change to **`WORKING`** — this means it's connected!

> **Tip:** If the QR code expires (shows "Click to reload QR"), stop the session and start it
> again. QR codes are only valid for ~60 seconds.

---

## Phase 4 — Verify everything works

Send a test message via the API to confirm WAHA is fully working.

1. Open the Swagger UI at: **http://localhost:3000**
2. Click **Authorize** (top-right), paste the **Api Key** from Step 2b.
3. Scroll to **chatting** → `POST /api/sendText` → click **Try it out**.
4. Set `chatId` to `[your_phone_number_without_+]@c.us` (e.g. `919876543210@c.us`).
5. Set `text` to `Hello from WAHA!` and `session` to `default`.
6. Click **Execute** — you should receive the message on your phone!

---

## How to restart WAHA after a reboot

WAHA stops when the computer restarts. To bring it back up:

1. Open Terminal (Mac) or PowerShell (Windows).
2. `cd ~/waha` (Mac) or `cd C:\waha` (Windows).
3. Run the `docker run` command from Step 2c again.
4. The dashboard will show the session is already `WORKING` — no re-scanning needed (session
   is saved in the `sessions` folder).

> **Want WAHA to start automatically?** Let the user know this is possible with Docker Compose
> and `restart: always`, and offer to set that up next if they want.

---

## Troubleshooting quick reference

| Problem | Fix |
|---|---|
| `docker: command not found` | Docker Desktop isn't running — open it from Applications/Start menu |
| Dashboard won't load | Make sure the terminal with WAHA is still open and running |
| QR code expired | Stop session in dashboard → start it again |
| Session shows `FAILED` | Stop session, wait 10s, start again |
| Port 3000 already in use | Run `docker rm -f waha` then retry Step 2c |
| Can't scan QR on phone | Make sure phone and computer are on the same WiFi |

---

## Communication guidelines for this skill

- Use short sentences. One idea per sentence.
- Before every terminal command, say what it does in plain English.
- After every step, check visually (screenshot or ask the user to confirm) before moving on.
- If something fails, stay calm and work through the troubleshooting table above.
- Celebrate milestones — "Docker is installed, great!" / "You're connected to WhatsApp!"
