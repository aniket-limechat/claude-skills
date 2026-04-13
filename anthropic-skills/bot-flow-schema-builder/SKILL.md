---
name: bot-flow-schema-builder
description: Turn a conversational use case into a complete, deployable LimeChat Bot Builder flow schema (nodes + edges + triggers + variables). Use this skill EVERY TIME Aniket describes a WhatsApp / chat / voice use case and wants the full bot flow designed — e.g. "design a lead gen flow for ABSLI", "build me a bot schema for order tracking", "I need a flow for cart recovery", "give me the schema for a CSAT collection bot", "design a voice agent flow for service booking", "build a flow schema for onboarding new users", or any variation of "turn this use case into a bot flow". Output is a strictly-valid flow envelope (matching the LimeChat Bot Builder API reference) that can be fed directly into the bot-flow-platform-deploy skill to go live. Do NOT use this skill for quality audits of existing flows (use bot-flow-quality-review) or for actually shipping an already-designed schema to the platform (use bot-flow-platform-deploy).
---

# Bot Flow Schema Builder

## What this skill does

Takes a **use case in plain English** and produces a **complete, validator-clean LimeChat Bot Builder flow JSON** — nodes, edges, triggers, variables, reminders, and metadata — ready to PATCH to `flow-builder.limechat.ai`.

Does NOT touch the platform. It only designs. Deployment happens via `bot-flow-platform-deploy`.

## When to trigger

- "Design a [use case] flow for [brand]"
- "Build me a bot schema for [X]"
- "I need a flow for [lead gen / cart recovery / CSAT / order tracking / appointment booking / returns / support triage]"
- "Give me the schema for [X]"
- "Turn this into a bot flow: [description]"
- Aniket pastes a blueprint doc (e.g. ABSLI_GenAI_Bot_Blueprint.docx) and says "build the schema"

## Required inputs (ask upfront if missing)

Use `AskUserQuestion` to pin these down before writing a single node:

1. **Brand / customer** — whose flow is this (e.g. ABSLI, Mahindra, Sugar Cosmetics)?
2. **Primary outcome** — lead capture? order status? CSAT? handoff?
3. **Entry point** — WhatsApp keywords? Ad click? QR code? Outbound broadcast? Web chat widget? Voice?
4. **Platform** — `whatsapp`, `web_chat`, `voice`, `instagram`, `messenger`?
5. **Inbox id** — which inbox in which account? (For salesdemo4, inbox = 6572.)
6. **Variables needed** — what data must the flow collect? (name, phone, age, consent, order_id, PAN, etc.)
7. **Integrations** — any API calls mid-flow? (premium calculator, order lookup, CRM push, knowledge base RAG, AI agent for objection handling)
8. **Handoff criteria** — when does it escalate to a human agent?
9. **Tone** — formal (BFSI), friendly (D2C), clinical (healthcare), terse (utility)?
10. **Language(s)** — English, Hindi, Hinglish, regional?

If Aniket provides a blueprint doc, extract answers from it first and only ask about gaps.

## Flow envelope — source of truth

Every flow is this shape. Do not deviate.

```json
{
  "name": "string",
  "description": "string",
  "platform": "whatsapp | web_chat | voice | instagram | messenger",
  "inbox": <integer>,
  "type": "bot",
  "triggers": {
    "target": "<UUID of entry node>",
    "and_expressions": [
      { "or_expressions": [ { "type": "keyword", "data": ["Hi","Hello","Hey"] } ] }
    ]
  },
  "nodes": [ ... ],
  "edges": [ ... ],
  "metadata": { ... }
}
```

## Node types (pick the right tool for the job)

| Node type | Use for | Key fields |
|---|---|---|
| `whatsapp` | Send text + up to 3 quick-reply buttons, or media | `messages[].text`, `messages[].buttons[]`, `messages[].media_url`, `wa_messaging_type` |
| `user_input` | Collect free-text input with validation | `variable_name`, `validators[]`, `fallback_node`, `allow_escalate`, `strict_always_ask` |
| `api_call` | Call an external REST endpoint mid-flow | `url`, `method`, `headers`, `body_type`, `body`, `response_bindings`, `fallback_node` |
| `code` | Run inline JS for lightweight transforms | `code`, `fallback_node` |
| `conditional` | Branch on variable values | `conditions[]`, `default_target` (via fallback edge) |
| `apply_tags` | Tag the contact in the CRM | `tags[]` |
| `time_delay` | Wait before next action | `timeframe: {days, hours, minutes, seconds}` |
| `flow` | Jump into another flow | `flow_id` |
| `perform_action` | Fire an ActionTemplate (return, refund, reschedule) | `action_id`, `action_schema` |
| `agent_handoff` | Terminal — hand to human | `team_id`, `escalation_reason` |
| `csat` | Collect rating + optional comment | `question`, `scale`, `followup_node_id` |
| `product_cards` / `static_product_card` | WhatsApp catalog | product refs |
| `selection` | Internal router (conditional-style) | ReactFlow source handle meta |

## Edge schema (CORRECTED — see API ref v3)

Edges are **discrete fields**, not a composite `###` string:

```json
{
  "source_node": "<UUID>",
  "destination_node": "<UUID>",
  "source_type": "node" | "button" | "fallback",
  "button_oid": "<UUID, only when source_type='button'>"
}
```

Rules:
- **Every quick-reply button** needs BOTH its own `target_node_id` AND an explicit edge with `source_type: "button"` and `button_oid` set. Skipping the edge leaves the canvas orphaned.
- **Every node with a `fallback_node` field** (api_call, user_input, action, conditional) needs an explicit `source_type: "fallback"` edge in addition to the `fallback_node` property.
- **Normal forward transitions** (whatsapp → flow, time_delay → next, etc.) use `source_type: "node"`.
- **Conditional nodes** emit one `"node"` edge per matched branch + one `"fallback"` edge for the default.

## Design process

### Step 1 — Map the happy path
Sketch the linear walkthrough first. Greeting → data capture → logic → response → next step → handoff or close. Do this in prose before any JSON.

### Step 2 — Identify branches
Where does the flow diverge? Buttons? Validation failures? Eligibility gates? Consent? Each divergence = a node with explicit edges.

### Step 3 — Pin variables
List every variable the flow collects or computes. Give each a snake_case name (`customer_name`, `age_band`, `is_smoker`, `pan`, `annual_income`). These feed `{{substitution}}` markers in text.

### Step 4 — Wire integrations
For each API call: URL, method, body shape, expected response keys, variable bindings, fallback target.

### Step 5 — Write the JSON
UUIDv4 every oid via `crypto.randomUUID()`. Keep oids stable within the design so the edges reference them correctly.

### Step 6 — Validate before returning
Self-check:
- Every `target_node_id` resolves to an existing node oid
- Every edge's `source_node` and `destination_node` exist
- Every `button_oid` on a button edge matches a real button oid on the source node
- Every `fallback_node` has a matching `source_type: "fallback"` edge
- Triggers target an existing entry node
- Text nodes ≤ 4096 chars, button titles ≤ 24 chars, max 3 quick-reply buttons per message
- `platform`, `inbox`, `type: "bot"` all present at top level
- No orphan nodes (every non-entry node is reachable from triggers.target)

## Output format

Return **three things**:

1. **One-screen summary** — 5-line overview: purpose, entry trigger, node count, edge count, key variables.
2. **Node-by-node walkthrough** — brief description of each node, what it sends/asks/does, and where it goes.
3. **The JSON** — full flow envelope in a ```json code block, ready to feed into `bot-flow-platform-deploy`.

Save the JSON to `/sessions/trusting-inspiring-ramanujan/mnt/outputs/<brand>_<use-case>_flow.json` so the deploy skill can pick it up.

## Tone & content principles (LimeChat house style)

- **Indian enterprise voice** — polite, direct, no emojis unless brand guidelines demand it
- **WhatsApp-first copy** — short sentences, clear CTAs, never more than 2 questions in one message
- **BFSI / healthcare tone** — formal, compliance-aware, always capture consent before PII
- **D2C tone** — warm, conversational, product-led
- **Always include a handoff path** — no flow should dead-end without an escape hatch to a human
- **Use {{variable}} substitution liberally** — personalization is free and lifts engagement
- **Fail safe** — every api_call needs a fallback node (graceful error message + retry or handoff)

## Example trigger phrases Aniket actually uses

- "Design me a lead gen flow for ABSLI term plans"
- "Build the schema for Mahindra test-drive booking"
- "I need a cart recovery flow for Sugar Cosmetics"
- "Turn this blueprint into a flow JSON"
- "Give me a voice agent flow for Taj reservations"
- "CSAT collection bot after ticket closure"
- "Order status tracker for Mamaearth"
- "Build the schema for a policy renewal reminder flow"

## Reference files to read before building

- `/Users/quantumcoder/Documents/Claude/Bot Builder/api-reference/LimeChat_BotBuilder_API_Reference.docx` — canonical API reference (v3+, edge schema corrected)
- `/Users/quantumcoder/Documents/Claude/Bot Builder/Schema - Nodes and Edges/` — Zod schemas for every node type; these are the ground truth
- Any blueprint doc Aniket uploads for the specific use case (e.g. ABSLI_GenAI_Bot_Blueprint.docx)

Always read the API reference first. The schemas there are authoritative; if this SKILL.md disagrees with the reference doc, the reference doc wins.
