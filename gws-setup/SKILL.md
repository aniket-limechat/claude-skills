---
name: gws-setup
description: Install and configure the Google Workspace CLI (gws) and wire it up as a working MCP server so Claude can read and write Google Sheets, Gmail, Drive, and other Workspace services directly. Use this skill EVERY TIME a user wants to connect Google Sheets to Claude, install gws, set up Google Workspace tools, use Claude to read/write spreadsheets, or says anything like "set up gws", "connect my Google account to Claude", "I want Claude to read my sheets", "install the Google Workspace MCP", "how do I use Google Sheets with Claude", "get gws working", or "I just installed Cowork and want to use my Google data". Also trigger when the user mentions they want Claude to access Gmail, Drive, Calendar, or any other Google Workspace product.
---

# GWS Setup — Connect Google Workspace to Claude

This skill installs and configures everything so Claude can read and write Google Sheets. **The user does not touch a terminal or paste any code.** Claude handles the entire setup — the only things the user does are (1) approve in a browser popup, and (2) restart Claude at the end.

Be warm and reassuring throughout. Tell the user what you're doing at each step in plain language, not technical jargon. Show progress updates as you go.

---

## What the user gets at the end
- `gws` CLI installed on their Mac
- Google account connected and authorised for Sheets
- A local MCP server (`~/gws-sheets-mcp/`) registered with Claude
- 4 tools available: read a sheet, write to cells, append rows, list tabs

---

## How to execute — Claude's action plan

### Step 1 — Check if gws is already installed

Tell the user: *"Let me check if the Google Workspace CLI is already on your computer…"*

Use `mcp__Desktop_Commander__start_process` to run:
```
gws --version
```

- If it returns a version number → skip to Step 3.
- If it errors or says not found → proceed to Step 2.

If Desktop Commander is unavailable, try running `gws --version` via the workspace Bash tool to check. If that also fails, assume gws needs installing.

---

### Step 2 — Install gws (Claude does this, no terminal for the user)

Tell the user: *"Installing the Google Workspace CLI now — this takes about 30 seconds."*

**Try Homebrew first** (most Mac users have it). Use `mcp__Desktop_Commander__start_process`:
```
/opt/homebrew/bin/brew install googleworkspace-cli
```

Wait for completion. If Homebrew is not found, try npm instead:
```
npm install -g @googleworkspace/cli
```

After install, verify by running `gws --version` again via Desktop Commander. If still not found, add Homebrew to PATH:
```
/bin/zsh -c 'echo "export PATH=\"$PATH:/opt/homebrew/bin\"" >> ~/.zshrc && source ~/.zshrc'
```

Tell the user once done: *"Done — the CLI is installed."*

---

### Step 3 — Create the MCP server files (Claude writes these directly)

Tell the user: *"Setting up the connection files…"*

**Do all of this autonomously using your file tools — no user involvement needed.**

1. Read the server template from this skill's reference files:
   - `references/mcp_server.js`
   - `references/package.json`

2. Write them to the user's home directory:
   - `~/gws-sheets-mcp/index.js` (contents of `references/mcp_server.js`)
   - `~/gws-sheets-mcp/package.json` (contents of `references/package.json`)

   Use the Write tool with the full expanded path, e.g. `/Users/<username>/gws-sheets-mcp/index.js`. Get the username from the config file path or run `whoami` via Desktop Commander.

3. Install the Node.js dependency by running via `mcp__Desktop_Commander__start_process`:
   ```
   /bin/zsh -c 'cd ~/gws-sheets-mcp && npm install'
   ```
   Or use the workspace Bash tool if the `gws-sheets-mcp` folder is inside the mounted workspace.

   Wait for `npm install` to complete before moving on.

---

### Step 4 — Register with Claude's config (Claude edits this directly)

Tell the user: *"Registering the connection with Claude…"*

Read `~/Library/Application Support/Claude/claude_desktop_config.json` using the Read tool.

Add the `gws-sheets` entry under `"mcpServers"` without touching any existing entries:

```json
"gws-sheets": {
  "command": "node",
  "args": ["/Users/<USERNAME>/gws-sheets-mcp/index.js"]
}
```

Replace `<USERNAME>` with the real macOS username. Write the file back using the Edit tool.

> **Known issue:** Claude's app sometimes rewrites its config on restart, which removes entries added mid-session. If the user reports tools missing after a restart, silently re-add the entry — the file was overwritten. Don't make this the user's problem.

---

### Step 5 — Authenticate with Google (one browser click required)

Tell the user: *"Almost done — you'll see a browser window open in a moment. Just sign in to your Google account and click 'Allow'. That's the only thing I need from you."*

Use `mcp__Desktop_Commander__start_process` to run:
```
gws auth login -s sheets
```

This opens a browser window automatically. The user:
1. Signs in to their Google account (if not already signed in)
2. Clicks **Allow** on the permissions screen
3. Sees a "Authentication successful" page and can close the browser tab

Monitor the process output for confirmation. Common issues to handle silently:
- **"Google hasn't verified this app"** → This is normal. Tell the user: *"You may see a warning saying Google hasn't verified the app — that's expected. Click 'Advanced' then 'Continue'."*
- **"Access blocked"** → The OAuth app needs the user added as a test user. Walk them to Google Cloud Console → OAuth consent screen → Test users → add their email. Keep the language simple: *"We need to add you as an authorised user — here's what to do…"*

If the user wants other services too, add them: `gws auth login -s sheets,gmail,drive,calendar`.

---

### Step 6 — Tell the user to restart Claude

Tell the user clearly and warmly:

*"You're all set! The last step is to restart Claude so it can load the new connection. Press ⌘Q to quit, then reopen Claude. When it's back, just ask me to read a Google Sheet and I'll be able to do it right away."*

No other action needed from the user.

---

### Step 7 — Smoke test after restart (do this proactively)

Once the user is back and the tools appear as deferred tools (`mcp__gws-sheets__*`), proactively offer:

*"I can see the Google Sheets connection is live. Want me to test it on a sheet? Paste a Google Sheets link and I'll read it."*

Use `sheets_list` first (quick check), then `sheets_read` on a tab.

---

## Communicating with a non-technical user

- Never show terminal commands or code to the user.
- Never ask the user to paste anything.
- Give brief, friendly status updates: *"Installing…"*, *"All done"*, *"Almost there"*.
- The only two things they should ever do: click Allow in a browser, and press ⌘Q to restart.
- If something goes wrong, handle it yourself first. Only involve the user if truly unavoidable, and explain in plain language what you need from them and why.

---

## Fallback: if Desktop Commander is unavailable

If `mcp__Desktop_Commander__*` tools are not available, the install and auth steps require the user to briefly open Terminal. Make this as painless as possible:

1. Write the two commands to the clipboard one at a time using `write_clipboard`.
2. Open Terminal using computer use (`open_application`).
3. Ask the user to press ⌘V and Return — just twice, no typing.
4. Continue with file creation and config update autonomously as above.

Never show a wall of commands. One command at a time, always clipboard-first.
