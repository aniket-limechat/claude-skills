---
name: limechat-web-inbox-creator
description: >
  Create a new Web inbox on a LimeChat account and return the widget token + test link. Use this skill EVERY TIME Aniket wants to create a web inbox, get a widget ID or widget token, generate a test chat link, set up a web channel, or spin up a new website inbox on any LimeChat account. Trigger on phrases like "create a web inbox", "create a new inbox", "get the widget id", "get the widget token", "give me a test link for the widget", "set up a web channel on [account]", "what's the test URL for this inbox", "spin up an inbox on [account name/id]", "I need a widget token for [account]".
---

# LimeChat Web Inbox Creator

Creates a new Web inbox on a specified LimeChat account and returns the widget token and test URL so you can immediately start testing conversations.

## Inputs

Collect from the user (or infer from context):

| Input | Required | Default |
|---|---|---|
| **Account** | Yes | — name (e.g. `Limechat_salesdemo4`) OR numeric ID (e.g. `28463`) |
| **Inbox name** | No | `Test Web Inbox` |
| **Domain** | No | `test.limechat.ai` |

If the account is ambiguous or missing, ask before proceeding.

---

## Step-by-step Workflow

### 1. Get a Chrome tab

Call `mcp__Claude_in_Chrome__tabs_context_mcp` with `createIfEmpty: true` (boolean). Use the returned `tabId` for all subsequent Chrome calls.

### 2. Resolve the account ID

**If a numeric account ID was given** → skip to Step 3, substituting `<ACCOUNT_ID>` directly.

**If an account name was given:**
1. Navigate to `https://app.limechat.ai/app/accounts/choose-account`
2. Call `read_page` (filter: interactive) — find the Search textbox and use `form_input` to type the account name.
3. Call `read_page` again — one link will appear. Its `href` is `/app/accounts/<ID>/dashboard`. Extract `<ID>` as the account ID.

### 3. Navigate to the new-inbox form

```
https://app.limechat.ai/app/accounts/<ACCOUNT_ID>/settings/inboxes/new/website
```

### 4. Fill in the creation form

Read the page — two textboxes will be present:
- **Website Name** — fill with the inbox name
- **Website Domain** — fill with the domain

Use `form_input` for both, then click Next:

```javascript
document.querySelector('button[type="submit"]').click()
```

Wait briefly; the page advances to the Agents step. The URL will be:
```
/settings/inboxes/new/<INBOX_ID>/agents
```
Extract `<INBOX_ID>` from this URL.

### 5. Skip agents — click Finish

```javascript
const btns = document.querySelectorAll('button');
const finish = Array.from(btns).find(b => b.textContent.trim() === 'Finish');
if (finish) finish.click();
```

### 6. Navigate to the Web Widget tab

```
https://app.limechat.ai/app/accounts/<ACCOUNT_ID>/settings/inboxes/<INBOX_ID>?tab=5
```

Then click the "Web Widget" tab to make sure it's active:

```javascript
const el = Array.from(document.querySelectorAll('*'))
  .find(e => e.textContent.trim() === 'Web Widget' && e.children.length === 0);
if (el) el.click();
```

### 7. Extract the widget token

Call `read_page` (filter: all, depth: 6). In the accessibility tree, look for the embed script section near the bottom of the page. The token appears as a generic element containing a quoted string like `'aVemU1NRCqpK2pNmVxHt97kJ'` adjacent to the text `websiteToken`.

Parse the token value: it is the alphanumeric string (20–30 chars) inside single quotes next to `websiteToken`.

If the token isn't visible in `read_page` output, fall back to reading the page's text directly and searching for the pattern:
```javascript
// Note: innerText may be blocked by security policies — use read_page first
document.body.innerText.match(/websiteToken[^']*'([^']+)'/)?.[1]
```

### 8. Report results

Return a clean summary:

```
✅ Web inbox created successfully

Account ID:      <ACCOUNT_ID>
Inbox ID:        <INBOX_ID>
Inbox Name:      <INBOX_NAME>
Widget Token:    <TOKEN>
Test Link:       https://app.limechat.ai/widget?website_token=<TOKEN>
```

The test link opens the live chat widget in a browser — useful for end-to-end testing before embedding on a real site.

---

## Notes

- The widget test URL format is `https://app.limechat.ai/widget?website_token=<TOKEN>` — not `/widget_test` (that returns 404).
- The inbox ID is visible in the URL during the Agents step (`/inboxes/new/<INBOX_ID>/agents`). Capture it there rather than navigating back to the inbox list.
- If navigation redirects back to the choose-account page, the session may have expired — report this to the user.
