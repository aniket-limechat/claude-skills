---
name: bot-scoping
description: >
  Use this skill whenever the user wants to scope, design, or document a GenAI bot or conversational AI assistant for a company. Triggers include: "scope a bot", "create a bot PRD", "design an AI agent", "build a chatbot spec", "define bot architecture", "create agent flows", or whenever the user shares a BRD, TLDV recording, API docs, or knowledge base and wants to turn them into a bot design. This skill produces a Whimsical architecture diagram and a comprehensive PRD Word document.
---

# Bot Scoping Skill

This skill takes inputs about a GenAI bot project and produces two outputs:
1. A **Whimsical diagram** showing the full 4-level agent architecture with well-defined agents, tasks, and flows
2. A **PRD Word document** following standard structure, covering all functional cases including API validations and UX

## Agent Architecture Model

Every bot is structured as exactly 4 levels. Keep this model in mind throughout — it drives everything:

| Level | Name | Responsibility |
|-------|------|----------------|
| 1 | **Bot Brain** | Highest-level orchestrator. Routes to the correct Agent. Company-wide guardrails live here. |
| 2 | **Agents** | Department-level (e.g., Sales, Support, HR). Routes to the correct Task within the department. |
| 3 | **Tasks** | A specific task within a department (e.g., Lead Qualification, Order Status). Routes to the correct Flow. |
| 4 | **Flows** | The actual workflow. Makes API calls, retrieves knowledge, handles decisions, produces responses. |

---

## Phase 1: Gather Inputs

Use AskUserQuestion to collect inputs. Accept URLs (Google Drive, Notion, Confluence, etc.) or file uploads. All inputs except the BRD are optional, but at least two are needed to produce useful output. Clearly mark which are optional.

Ask for all four at once to avoid back-and-forth:
- **TLDV recording** (transcript or summary) — captures stakeholder intent, pain points, implicit requirements
- **API documentation** — defines technical capabilities, constraints, validation rules
- **Knowledge base docs** — defines what the bot knows and can retrieve
- **BRD (Business Requirements Document)** — defines business goals, success metrics, scope

After gathering inputs, fetch/read them using WebFetch (for URLs) or Read (for file paths under the mounted workspace).

**If some inputs are missing:** Proceed with what's available but note the gaps explicitly in the PRD's Open Questions section. For example, if there are no API docs, document the APIs as TBD and flag them. If there's no TLDV, lean on the BRD more heavily for stakeholder intent.

---

## Phase 2: Extract Signal from Each Input

Process inputs in parallel where possible. Extract the following from each:

### From the BRD
- **Company name** and **bot name/purpose**
- **Business goals** — what the bot should achieve
- **Departments or functional areas** mentioned → these become **Agents**
- **Use cases or scenarios** → these become **Tasks** and **Flows**
- **Out-of-scope items** — explicit exclusions
- **Compliance, policy, or tone requirements** → these become **Bot Brain guardrails**
- **Success metrics / KPIs**
- **User personas** — who interacts with the bot

### From the TLDV recording
- **Stakeholder pain points** — what problems triggered this bot initiative
- **Implicit requirements** — things discussed verbally that may not appear in the BRD
- **Priority signals** — what stakeholders mentioned as "must-have" vs "nice-to-have"
- **Edge cases** raised conversationally
- **User personas** mentioned in context

### From the API documentation
For each endpoint, extract:
- **Endpoint path and method**
- **Parameters** (required vs optional, types, constraints)
- **Validation rules** — what inputs are rejected and why
- **Response schema** — what the Flow can use in its reply
- **Error codes and their meanings** — drives error handling in Flows
- **Authentication requirements**
- **Rate limits**

Map each endpoint to which Task/Flow it would power.

### From the Knowledge Base docs
- **Knowledge domains** — what topics the bot can answer from KB
- **Content structure** — how information is organized
- **Which Flows require KB lookups** vs which are purely API-driven

---

## Phase 3: Synthesize the Architecture

After extracting signal, synthesize the full 4-level architecture. Be opinionated — don't list every possible option, commit to a clear design.

### Bot Brain
- Name: `[Company] Bot` or whatever the BRD specifies
- Routing logic: A summary of how it decides which Agent to invoke (intent classification)
- Guardrails: List company-wide rules (compliance, off-topic handling, escalation policy, language/tone constraints)
- Fallback: What happens when no Agent matches (human handoff, error message, etc.)

### Agents (one per department/functional area)
For each Agent:
- **Name**: e.g., `Sales Agent`, `Support Agent`
- **Responsibility**: What department or domain this covers
- **Triggers**: What kinds of user messages route here
- **Tasks it delegates to**: List of Tasks under this Agent

### Tasks (one per distinct capability within an Agent)
For each Task:
- **Name**: e.g., `Lead Qualification`, `Order Status Lookup`
- **Parent Agent**: Which Agent owns this
- **Responsibility**: The specific thing this Task handles
- **Trigger conditions**: What routes to this Task vs other Tasks in the same Agent
- **Flows it delegates to**: List of Flows under this Task

### Flows (the actual workflows)
For each Flow:
- **Name**: e.g., `Fetch Order by ID`, `Submit Lead to CRM`
- **Parent Task**: Which Task triggers this
- **Steps**: The sequence of actions (user input collection → validation → API call → KB lookup → response)
- **API calls**: Which endpoints are used, with parameter mapping
- **Validation logic**: What gets validated before the API call, and what error messages are shown
- **Decision branches**: Conditional paths (success, partial, failure, edge cases)
- **KB lookups**: If any
- **Response**: What the bot says back to the user

---

## Phase 4: Create the Whimsical Diagram

Use the Whimsical MCP to create a **flowchart** showing the full architecture. Follow this structure:

1. **Start with `mcp__Whimsical__flowchart_create`** — create the diagram with a descriptive title like "[Company] Bot Architecture"

2. **Use the 4-level hierarchy as the visual structure**:
   - Bot Brain at the top
   - Agents on the second row, connected from Bot Brain
   - Tasks on the third row, connected to their parent Agent
   - Flows on the fourth row, connected to their parent Task
   - For each Flow, show the key steps as sub-nodes if the diagram tool supports it

3. **Label each node clearly** with its name and a one-line description of its responsibility

4. **Show decision points** within Flows (e.g., "Valid ID?" → Yes/No branches)

5. **Annotate API calls** on the relevant Flow steps (e.g., "GET /orders/{id}")

6. If the diagram becomes very large (more than ~5 Agents), create one top-level overview diagram plus one focused flowchart per Agent showing its Tasks and Flows in detail.

After creating the diagram, use `mcp__Whimsical__board_snapshot` or the read tool to verify it rendered correctly. Share the Whimsical link with the user.

---

## Phase 5: Create the PRD

Read the docx skill before writing the PRD — it contains essential instructions for producing high-quality Word documents. Find it at the skills path alongside this skill (e.g., `.claude/skills/docx/SKILL.md`).

The PRD must follow this standard structure. Be thorough on sections 7 and 9 — these are where the most value lies.

---

### PRD Template

```
# [Bot Name] — Product Requirements Document

**Version:** 1.0
**Date:** [Today's date]
**Status:** Draft

---

## 1. Executive Summary
One paragraph: what the bot does, which company it serves, and the core business value.

## 2. Problem Statement
What problems exist today that this bot solves? Pull from TLDV pain points and BRD rationale.

## 3. Goals & Non-Goals
### Goals
Numbered list of what the bot will achieve (tie to BRD success metrics).

### Non-Goals
What is explicitly out of scope (pull from BRD out-of-scope items and TLDV constraints).

## 4. User Personas
For each persona: name/role, goals, pain points, and how the bot helps them.

## 5. User Stories
As a [persona], I want to [action] so that [outcome].
Cover at least one user story per Task.

## 6. Functional Requirements

### 6.1 Bot Brain
- Intent routing logic
- Supported Agents (list)
- Company guardrails (compliance rules, off-topic handling)
- Fallback and escalation behavior

### 6.2 [Agent Name] Agent
(Repeat for each Agent)
- Responsibility
- Routing logic to Tasks

#### 6.2.1 [Task Name]
(Repeat for each Task under the Agent)
- Responsibility
- Trigger conditions

##### Flow: [Flow Name]
(Repeat for each Flow under the Task)
- Step-by-step description
- Inputs collected from user
- Validation rules
- API call details (endpoint, method, key parameters)
- Success path: what the bot responds
- Error paths: what the bot responds for each error condition
- Edge cases

## 7. Non-Functional Requirements
- **Performance**: Response latency targets
- **Reliability**: Uptime/availability expectations
- **Security**: Data handling, PII, authentication
- **Scalability**: Expected volume
- **Compliance**: Regulatory or policy constraints

## 8. Technical Requirements

### 8.1 API Integrations
For each API integration:
- Endpoint and method
- Authentication mechanism
- Required parameters and types
- Validation rules (what is accepted/rejected)
- Response schema (fields the bot uses)
- Error codes and handling strategy
- Rate limits and retry logic

### 8.2 Knowledge Base Integration
- KB system/platform
- Query mechanism
- Domains covered
- Fallback when KB returns no result

## 9. UX & Conversation Design
- Bot persona: tone, name, language style
- Welcome message and onboarding flow
- Input collection patterns (single vs multi-step)
- Disambiguation strategy (when intent is ambiguous)
- Validation error messaging (user-friendly, not technical)
- Fallback messaging (unknown intent)
- Human escalation trigger and handoff message
- Conversation memory / context retention rules

## 10. Edge Cases & Error Handling
A table or structured list covering:
| Scenario | Trigger | Bot Response | Notes |
|----------|---------|--------------|-------|

Cover: invalid inputs, API failures, timeout, partial results, unauthorized access, rate limiting, empty results, ambiguous user intent.

## 11. Success Metrics
How will success be measured? (Pull from BRD KPIs)
- Quantitative: e.g., containment rate, CSAT, resolution time
- Qualitative: e.g., user feedback, escalation rate

## 12. Out of Scope
What this bot will not do. Be specific.

## 13. Open Questions
Unresolved decisions that need stakeholder input before development begins.

## 14. Appendix
- API endpoint reference table
- Link to Whimsical architecture diagram
- Glossary of terms
```

---

## Output Checklist

Before finishing, verify:
- [ ] Whimsical diagram shows all 4 levels (Bot Brain → Agents → Tasks → Flows)
- [ ] Each Flow has at least one API endpoint or KB lookup mapped to it
- [ ] PRD section 6 covers every Agent, Task, and Flow from the architecture
- [ ] PRD section 8.1 has a row for every API endpoint found in the API docs
- [ ] PRD section 10 covers API error codes from the API docs
- [ ] PRD section 9 has specific copy for fallback and escalation messages
- [ ] Whimsical link is included in PRD appendix
- [ ] Both files are saved to the workspace folder and shared with the user
