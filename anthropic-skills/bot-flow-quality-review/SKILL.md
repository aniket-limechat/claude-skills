---
name: bot-flow-quality-review
description: Audit the quality of an existing LimeChat Bot Builder flow — structural, schema, UX, content, routing, and business-logic checks — and return a prioritized defect list with specific fixes. Use this skill EVERY TIME Aniket wants an existing bot flow reviewed for quality, asks "is this flow good", "audit this flow", "review this bot", "what's wrong with this flow", "QA this bot", "check the schema for flow X", "is this flow production-ready", "find bugs in this flow", "why isn't this flow converting", or provides a flow JSON / flow id / flow URL and asks for a critical pass. Also trigger when he says "do a diagnostic on flow Y", "score this flow", or "give me a checklist review of this bot". Do NOT use this skill to DESIGN a new flow from scratch (use bot-flow-schema-builder) or to SHIP changes to the platform (use bot-flow-platform-deploy). This skill only reads and reports; it never writes back to the platform.
---

# Bot Flow Quality Review

## What this skill does

Loads an existing flow (from JSON, flow id, or URL), runs it through a 7-layer audit, and returns a **prioritized defect list** grouped by severity, with **specific fixes** for each issue. Read-only. No platform writes.

## When to trigger

- "Is this flow good?"
- "Audit flow 2464"
- "Review this bot schema"
- "What's wrong with the ABSLI flow?"
- "QA this flow before I ship it"
- "Is this flow production-ready?"
- "Why isn't the cart recovery flow converting?"
- "Find bugs in this flow"
- Aniket pastes a flow JSON and asks for critique
- Aniket gives a URL like `https://automation.limechat.ai/app/bot-flows/2464`

## Input forms this skill accepts

1. **Flow JSON pasted inline** — review directly.
2. **Flow id (integer)** — e.g. "review flow 2464". Fetch via `GET flow-builder.limechat.ai/bot_builder/flows/{url_id}` with the browser-extracted JWT + `x-fb-account-id: 11651` header.
3. **Flow URL** — e.g. `https://automation.limechat.ai/app/bot-flows/2464`. Extract the url_id from the path.
4. **File path** — e.g. `/sessions/.../outputs/ABSLI_flow.json`.

For fetching from the platform, reuse the pattern from the deploy skill (XHR-intercepted token via the Chrome MCP, account header = 6572→inbox / 11651→account).

## The 7-layer audit

### Layer 1 — Schema validity
Strict structural checks. Anything that fails here = **P0**, would reject on PATCH.

- `name`, `description`, `platform`, `inbox`, `type: "bot"` all present at top level
- `triggers.target` is a valid UUID and points to an existing node
- Every node has `oid`, `type`, `node_name`
- Every WhatsApp node has `messages[]`, each message has `text` (≤4096 chars), `type`, and ≤3 buttons
- Every quick-reply button has `oid`, `type: "quick_reply"`, `title` (≤24 chars), `target_node_id`
- Every edge has `source_node`, `destination_node`, `source_type`
- When `source_type: "button"`, `button_oid` must be present and match a real button on the source node
- No duplicate oids anywhere
- `wa_messaging_type` is set on every WhatsApp node (`sessional_message` or `hsm`)

### Layer 2 — Graph integrity
Routing correctness. Failures here = **P0** — runtime breakage.

- Every `target_node_id` resolves to an existing node oid
- Every edge's `source_node` and `destination_node` exist in `nodes[]`
- Every non-entry node is reachable from `triggers.target` (no orphans)
- No cycles unless explicitly intentional (flag all cycles)
- Every node with a `fallback_node` field has a matching `source_type: "fallback"` edge
- Every `user_input`, `api_call`, `perform_action`, `code`, `conditional` node has a `fallback_node` set (never trust user or network)
- At least one terminal node exists (agent_handoff, csat, or intentional dead-end)

### Layer 3 — Content quality
Copy hygiene. Failures here = **P1** — ships but hurts conversion.

- No typos, grammar issues, or broken `{{substitutions}}`
- Every `{{variable}}` is declared earlier in the flow (server-side validator rejects out-of-scope vars)
- No unused variables
- Button titles are action-oriented ("Get a Quote", not "OK")
- Messages ≤ 2 questions each — never stack 3+ questions in one send
- Consent captured before any PII collection (age, income, PAN, health data)
- Compliance disclaimers present where required (BFSI, healthcare, insurance)
- Language consistent throughout (no random English in a Hindi flow)
- Tone matches brand (BFSI = formal, D2C = warm, utility = terse)

### Layer 4 — UX & conversation design
Drop-off risk analysis. Failures here = **P1** or **P2**.

- No single message has more than 3 buttons (WhatsApp hard cap)
- No dead-ends without a handoff path
- Error states are graceful (never "technical error, try again" — always actionable)
- Reminders configured on drop-off-prone nodes (user_input, csat)
- Time delays are reasonable (never > 24h without clear reason)
- Back-navigation available where it matters (let users correct input)
- Clear "what happens next" after any handoff

### Layer 5 — Integration resilience
API call robustness. Failures here = **P1**.

- Every `api_call` has a `fallback_node` wired to a real graceful-failure path
- Timeouts are set (default is too long)
- Response bindings handle null / missing keys
- Error messages don't leak stack traces or raw API responses
- Retries are bounded (infinite retry = DoS risk on upstream)
- Auth credentials not hardcoded in URLs or headers (should be vars)

### Layer 6 — Business logic
Does the flow actually serve the stated outcome? Failures here = **P2** but potentially deal-breakers.

- Lead-gen flows capture the minimum qualifying fields for the sales team
- Support flows route by issue type, not randomly
- Cart-recovery flows include the abandoned SKU and a personalized CTA
- CSAT flows trigger at the right moment (post-resolution, not mid-conversation)
- Eligibility gates (age, income, geography) happen early to avoid wasted turns
- The "next action" after success is clear (not just "thanks, bye")

### Layer 7 — Analytics & observability
Can you debug and improve this flow after launch? Failures here = **P3**.

- Key nodes have tag applications (`apply_tags`) for funnel tracking
- Conversion nodes are clearly identifiable (handoff, form_submit, purchase)
- Variable names are descriptive (not `var1`, `temp`, `x`)
- `node_name` on every node is human-readable (for the Slack alerts and dashboards)

## Output format

Return a structured report:

### 1. Header
- Flow name, id, platform, inbox
- Node count, edge count, entry trigger
- Overall verdict: **Ship-ready** / **Fix P0s first** / **Needs significant rework**

### 2. Defect table
Columns: Severity · Layer · Node/Edge · Issue · Fix

Group by severity (P0 → P1 → P2 → P3). Within each severity, order by impact.

**Severity definitions:**
- **P0** — Blocks publish or breaks runtime. Must fix.
- **P1** — Ships but hurts conversion or UX. Should fix before launch.
- **P2** — Polish / robustness. Fix in next iteration.
- **P3** — Nice-to-have. Backlog.

### 3. Happy-path trace
Walk through the flow as a typical user would experience it. Highlight friction points inline.

### 4. Drop-off heatmap (if node stats are present)
Use the `data.stats` fields (`sent_count`, `unique_sent_count`, `click_count`, `read_count`, `failed_count`, etc.) to flag nodes with anomalous drop-off. If stats are absent, skip this section.

### 5. Top 3 recommendations
The three highest-leverage fixes. Be opinionated — Aniket wants signal, not a laundry list.

### 6. Ready-to-paste corrections
For each P0 and P1, give the exact JSON patch (before/after) so the fix can be applied by `bot-flow-platform-deploy` without another design round.

## Tools and references

- **Read the API reference first** — `/Users/quantumcoder/Documents/Claude/Bot Builder/api-reference/LimeChat_BotBuilder_API_Reference.docx` (v3+). The edge schema is `{source_node, destination_node, source_type, button_oid}` — there is no composite oid.
- **Read the Zod source of truth** — `/Users/quantumcoder/Documents/Claude/Bot Builder/Schema - Nodes and Edges/` — every validation rule in this skill should trace to a schema file.
- **For live fetches** — use Chrome MCP + XHR-intercepted JWT + `x-fb-account-id: 11651`. Never use the UI.
- **For node stats** — these are on `node.data.stats` and are read-mostly. Fields: `sent_count`, `unique_sent_count`, `click_count`, `unique_click_count`, `read_count`, `unique_read_count`, `delivered_count`, `unique_delivered_count`, `failed_count`, `unique_failed_count`, `clicks`.

## What this skill will NEVER do

- Never modify the flow on the platform (that's `bot-flow-platform-deploy`)
- Never design a new flow from scratch (that's `bot-flow-schema-builder`)
- Never mark a flow "ship-ready" if it has any P0s
- Never give vague feedback ("looks fine, could be better") — every finding must be actionable
- Never skip the schema layer, even for obviously-working flows (the validator is the source of truth)

## Example invocations

- "Review flow 2464 and tell me what's broken"
- "QA the ABSLI lead gen flow before I publish it"
- "Audit this JSON: { ... }"
- "Is the Mahindra test-drive flow ready to ship?"
- "Find bugs in the cart recovery flow"
- "Score this flow against the checklist"
- "Why is the handoff rate so high on flow 1887?"
