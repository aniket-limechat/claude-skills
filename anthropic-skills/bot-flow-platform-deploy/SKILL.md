---
name: bot-flow-platform-deploy
description: Ship a designed LimeChat Bot Builder flow schema onto automation.limechat.ai via the flow-builder REST API — create or update the flow, PATCH the full node/edge graph, verify via GET, and (on explicit approval) publish. Use this skill EVERY TIME Aniket wants a schema actually deployed to the platform without touching the UI — e.g. "ship this flow", "deploy the schema to salesdemo4", "push this flow JSON to the platform", "create this flow on automation", "update flow 2464 with this JSON", "publish the ABSLI flow", "apply the schema to the bot builder", "land this flow in the account", or "PATCH this to flow-builder". Always uses the API (never UI clicks) — auth via browser-extracted JWT + required x-fb-account-id header. Do NOT use this skill to DESIGN a new flow (use bot-flow-schema-builder) or to AUDIT an existing one (use bot-flow-quality-review). This skill only ships.
---

# Bot Flow Platform Deploy

## What this skill does

Takes a **designed flow schema** (from `bot-flow-schema-builder`, a file, or pasted JSON) and lands it on `flow-builder.limechat.ai` via authenticated REST calls. Creates or updates the flow, verifies the write, and optionally publishes — all without touching the UI.

**Do not use the UI.** Ever. UI automation is slow, brittle, and the UI was the reason Aniket explicitly said "Do not use the UI!!!" in the first place.

## When to trigger

- "Ship this flow"
- "Deploy the schema to salesdemo4"
- "Push this JSON to the platform"
- "Create this flow on automation.limechat.ai"
- "Update flow 2464 with this JSON"
- "PATCH this to flow-builder"
- "Publish the ABSLI flow"
- "Apply the schema to the bot builder"
- "Land this in the salesdemo4 account"

## Account & inbox defaults

| Env | Account | Account id (`x-fb-account-id`) | Default inbox |
|---|---|---|---|
| Limechat_salesdemo4 | salesdemo4 | **11651** | 6572 |

Always confirm with Aniket if the target differs.

## Auth flow (one-time per session)

The flow-builder API requires an **Auth0 JWT** that the browser SPA stores in localStorage, plus the **`x-fb-account-id`** header. The SPA uses XMLHttpRequest (not fetch), so fetch-based interceptors miss it. Use XHR patching.

### Step 1 — Request Chrome access
```
request_access(applications=["Claude in Chrome" /* or Chrome */])
```

### Step 2 — Navigate to automation.limechat.ai
```
mcp__Claude_in_Chrome__navigate(url="https://automation.limechat.ai/app/bot-flows")
```
Wait for the flow list to load (this triggers an XHR to the API, populating headers we need to capture).

### Step 3 — Inject the XHR interceptor
Use `mcp__Claude_in_Chrome__javascript_tool` with `action: "javascript_exec"` and an IIFE that:
1. Monkey-patches `XMLHttpRequest.prototype.open`, `setRequestHeader`, and `send`
2. Captures all request headers on any request to `flow-builder.limechat.ai`
3. Stores them on `window.__lc_headers`
4. Never returns the token to the model output (don't exfiltrate secrets)

```js
(() => {
  const _open = XMLHttpRequest.prototype.open;
  const _set = XMLHttpRequest.prototype.setRequestHeader;
  const _send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function(method, url) {
    this.__url = url; this.__headers = {};
    return _open.apply(this, arguments);
  };
  XMLHttpRequest.prototype.setRequestHeader = function(k, v) {
    if (this.__headers) this.__headers[k] = v;
    return _set.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function() {
    if (this.__url && this.__url.includes('flow-builder.limechat.ai')) {
      window.__lc_headers = this.__headers;
    }
    return _send.apply(this, arguments);
  };
  return 'patched';
})()
```

### Step 4 — Trigger a flow list refresh
Click any flow or scroll the list — this fires an XHR and populates `window.__lc_headers`.

### Step 5 — Confirm capture without leaking the token
```js
(() => Object.keys(window.__lc_headers || {}))()
```
This returns only header **names**, not values. Expect to see `Authorization`, `x-fb-account-id`, `Content-Type`. If present, proceed. Never log or return the token itself.

### Step 6 — Use the captured headers for all subsequent calls
All API calls from here must be made via `javascript_tool` inside the same page context, so they reuse `window.__lc_headers` without exposing the token to the model.

## Core endpoints

Base URL: `https://flow-builder.limechat.ai`

| Verb | Path | Purpose |
|---|---|---|
| GET | `/bot_builder/flows` | List flows |
| GET | `/bot_builder/flows/{url_id}` | Fetch single flow (full envelope) |
| POST | `/bot_builder/flows` | Create new flow |
| PATCH | `/bot_builder/flows/{url_id}` | Update nodes/edges/triggers/metadata (full graph replace) |
| PATCH | `/bot_builder/flows/{url_id}/publish` | Publish (separate sub-route — NOT a flag on update) |
| DELETE | `/bot_builder/flows/{url_id}` | Soft delete |

All requests need:
```
Authorization: Bearer <JWT>
x-fb-account-id: 11651
Content-Type: application/json
```

## Deploy workflow

### Case A — New flow
1. Take the schema JSON from the user or from `bot-flow-schema-builder` output.
2. POST `/bot_builder/flows` with `{ name, description, platform, inbox, type: "bot" }` to create the shell.
3. Capture the `url_id` (e.g. 2464) and `staging_flow_id` (e.g. 92268) from the response.
4. PATCH `/bot_builder/flows/{url_id}` with the full envelope: `{ name, description, platform, inbox, type: "bot", triggers, nodes, edges, metadata }`.
5. GET to verify: node count, edge count, trigger target, and `metadata.has_changes: true`.
6. Report the flow URL: `https://automation.limechat.ai/app/bot-flows/{url_id}`.
7. **Ask before publishing.** Do not publish without explicit "yes publish it" from Aniket.

### Case B — Update existing flow
1. Take the url_id from Aniket ("update flow 2464 with this JSON").
2. GET current state first — so you can diff and confirm you're updating the right flow.
3. Show Aniket a **1-line diff summary** ("Replacing 6 nodes, 11 edges, keeping name and trigger. Proceed?") and wait for confirmation.
4. PATCH `/bot_builder/flows/{url_id}` with the full envelope.
5. GET to verify round-trip.
6. Report result.

### Case C — Publish
Publish is always a **separate, explicit step**. Never auto-publish.
1. Confirm Aniket wants to publish (exact words like "publish it" or "go live").
2. PATCH `/bot_builder/flows/{url_id}/publish` with the required `snapshot_url` payload.
3. GET to confirm `metadata.is_published: true` and `has_changes: false`.
4. Report the live URL.

## PATCH body — required top-level fields

```json
{
  "name": "ABSLI Term Plan Lead Gen",
  "description": "...",
  "platform": "whatsapp",
  "inbox": 6572,
  "type": "bot",
  "triggers": {
    "target": "<entry-node-oid>",
    "and_expressions": [{ "or_expressions": [{ "type": "keyword", "data": ["Hi","Hello","Hey"] }] }]
  },
  "nodes": [ ... ],
  "edges": [ ... ],
  "metadata": { ... }
}
```

**Do not omit** `platform`, `inbox`, `type` at the top level. The API rejects with `400 platform is required` otherwise (learned this the hard way on the ABSLI deploy).

## Edge schema (authoritative — matches API ref v3)

```json
{
  "source_node": "<UUID>",
  "destination_node": "<UUID>",
  "source_type": "node" | "button" | "fallback",
  "button_oid": "<UUID, only when source_type='button'>"
}
```

There is **no composite `oid` field** on edges. Older versions of the API reference had this wrong; the live API uses discrete fields. Verified by round-tripping 11 button edges on flow 2464.

## Verification checklist (run after every PATCH)

GET the flow and confirm:
- `name` matches what was sent
- `nodes.length` matches expected
- `edges.length` matches expected
- `triggers.target` is the correct entry node oid
- `triggers.and_expressions[0].or_expressions[0].data` is the expected keyword list
- `metadata.has_changes: true` (unsaved changes indicator)
- `metadata.is_published` is whatever it was before (never flipped silently)
- No edges reference non-existent node oids
- No buttons reference non-existent `target_node_id`s

If any check fails, **do not proceed to publish**. Show the diff, stop, and ask Aniket what to do.

## Safety rails

- **Never publish automatically.** Always wait for explicit approval.
- **Never delete flows.** If Aniket asks to delete one, confirm twice — deletion is a prohibited action in most contexts and needs manual action from him.
- **Never modify share permissions** (prohibited action per system rules).
- **Never expose the JWT.** Do not return it, log it, paste it, or write it to a file. Always operate inside the browser JS context.
- **Never touch production accounts** without explicit confirmation. Default to salesdemo4 (account 11651) unless told otherwise.
- **Never run PATCH without first GET-ing** the current state for an update. Diff it, summarize, ask.

## Output format

After a successful deploy, return:

1. **One-line status**: "Deployed flow '<name>' (url_id <N>) to <account>. 6 nodes, 11 edges, trigger: [Hi, Hello, Hey]."
2. **Flow URL**: `https://automation.limechat.ai/app/bot-flows/{url_id}`
3. **Publish state**: `is_published: false` / `true`, `has_changes: true` / `false`
4. **Next action prompt**: "Ready to publish? (yes / no / let me review first)"

Do not dump the full JSON unless Aniket asks for it.

## Example invocations

- "Ship this JSON to salesdemo4"
- "Deploy the ABSLI flow to flow 2464"
- "Create a new flow on automation with this schema"
- "Update flow 1887 with the new greeting node"
- "PATCH this envelope to flow-builder"
- "Go ahead and publish flow 2464"

## Reference files

- `/Users/quantumcoder/Documents/Claude/Bot Builder/api-reference/LimeChat_BotBuilder_API_Reference.docx` (v3+) — authoritative endpoint, header, and schema reference
- `/Users/quantumcoder/Documents/Claude/Bot Builder/Schema - Nodes and Edges/` — Zod schemas for server-side validation

Read the API reference before every deploy — it's the source of truth for required fields, headers, and edge cases. If this SKILL.md disagrees with the reference doc, the reference doc wins.
