# Claude Skills Library

A collection of Claude Cowork skills organized by domain. These skills extend Claude with specialized capabilities across operations, sales, marketing, content creation, bot development, and more — built for LimeChat and general enterprise use.

## Table of Contents

- [LimeChat Operations (anthropic-skills)](#limechat-operations-anthropic-skills)
  - [Daily Operations](#daily-operations)
  - [LinkedIn & Content](#linkedin--content)
  - [Bot Development](#bot-development)
  - [Outbound & Prospecting](#outbound--prospecting)
  - [Document & File Utilities](#document--file-utilities)
  - [Platform Utilities](#platform-utilities)
- [Apollo](#apollo)
- [Common Room](#common-room)
- [Cowork Plugin Management](#cowork-plugin-management)
- [Enterprise Search](#enterprise-search)
- [Google Workspace Setup](#google-workspace-setup)
- [Marketing](#marketing)
- [Onboarding Ops](#onboarding-ops)
- [Productivity](#productivity)
- [Sales](#sales)
- [TLDV](#tldv)
- [Slack by Salesforce](#slack-by-salesforce)
- [WhatsApp (WAHA)](#whatsapp-waha)

---

## LimeChat Operations (anthropic-skills)

Custom skills built for LimeChat's founder workflow — covering daily briefings, bot builder, outbound sales, LinkedIn content, and team ops.

### Daily Operations

#### `ops-daily-brief`
Morning operations digest that reads all active initiatives from Notion, scans mapped Slack channels for signals from the last 24h, checks open and overdue tasks, surfaces TLDV highlights from yesterday's meetings, and produces a structured digest grouped by initiative priority. Posts output to `#aniket-daily-digest` on Slack.

**Trigger:** "run my morning brief", "give me today's brief", "daily digest", "what's happening across initiatives"

---

#### `ops-morning-planner`
Morning action planner that reads all active initiatives and signal sources, then proposes specific pre-drafted actions for approval. Nothing executes until explicitly approved. Designed for async review before acting.

**Trigger:** "run the morning planner", "what should I action today", "suggest today's actions", "plan my morning"

---

#### `ops-initiative-brief`
On-demand deep-dive into a single initiative. Loads the initiative from Notion, scans all its Slack channels, pulls all open tasks, checks relevant TLDV meetings, and returns a comprehensive brief with clear next actions.

**Trigger:** "brief me on [initiative]", "what's happening with [initiative]", "catch me up on fundraise / enterprise sales / voice AI"

---

#### `ops-enterprise-email-scan`
Enterprise sales email scanner that pulls active deals from HubSpot, extracts contact emails, searches Gmail for threads with those contacts, and surfaces genuine prospect threads that need action.

**Trigger:** "any emails from deals?", "check prospect emails", "which deals have recent email activity?"

---

#### `slack-daily-summary`
On-demand Slack digest that reads key channels across all sections — Important, SOS, Starred, Key Projects, Daily Review, Weekly Review — and delivers a structured summary showing only signal, no noise.

**Trigger:** "what did I miss?", "give me my Slack summary", "any SOS issues?", "catch me up", "Slack digest"

---

#### `tldv-call-summary`
Daily TLDV call intelligence digest. Fetches all external meetings from the previous day, classifies them into Sales and Implementation tracks, extracts structured intelligence from highlights, and posts a clean digest to Slack.

**Trigger:** "what happened on calls yesterday", "summarise my sales calls", "any blockers from implementation calls", "check TLDV"

---

### LinkedIn & Content

#### `linkedin-post`
Drafts LinkedIn posts matching Aniket's brand voice using proven viral formats optimised for the LinkedIn algorithm. Works from a topic, raw thought, or one-line idea.

**Trigger:** "write a post about X", "draft something about Y", "I want to post about Z"

---

#### `linkedin-weekly-research`
Generates a weekly LinkedIn content brief by researching trending topics in enterprise AI, voice AI, and WhatsApp automation in India. Produces 4–6 ready-to-write post ideas each with a hook, content pillar, recommended format, and core angle. Output saved as a dated markdown file.

**Trigger:** "run the weekly research", "what should I post about", "give me topics for this week", "build my content calendar"

---

#### `linkedin-post-reviewer`
Weekly LinkedIn post virality auditor and rewriter. Reads next week's planned posts, runs them through virality quality gates, identifies blockers per post, produces actionable fixes, and rewrites each post — then saves updated versions to file.

**Trigger:** "review next week's posts", "audit my upcoming posts", "check my posts for virality", "run the post review"

---

#### `linkedin-engagement-tracker`
Fetches last week's LinkedIn post engagement metrics (impressions, reactions, comments, reposts) by navigating to LinkedIn analytics and updates the LinkedIn workspace HTML with real numbers.

**Trigger:** "how did my posts do last week", "get my LinkedIn metrics", "run the engagement tracker", "pull my engagement data"

---

#### `twitter-content-research`
Twitter/X viral content researcher. Searches X.com with `min_faves:100` across 7 content pillars, filters for enterprise adoption discourse, and outputs an `.xlsx` with verified engagement data and LinkedIn post angles.

**Trigger:** "find viral tweets", "what's trending on Twitter", "Twitter content ideas", "viral tweets this week"

---

#### `nano-banana-imagegen`
AI image generation using Google's Gemini API via Nano Banana. Handles generating, editing, and restoring images — icons, banners, social graphics, diagrams, and more.

**Trigger:** "generate an image", "create a picture of", "design a visual", "banner image", "social media graphic"

---

### Bot Development

#### `bot-flow-schema-builder`
Turns a conversational use case into a complete, deployable LimeChat Bot Builder flow schema (nodes + edges + triggers + variables). Output is a strictly-valid flow envelope that can be fed directly into `bot-flow-platform-deploy`.

**Trigger:** "design a lead gen flow for ABSLI", "build me a bot schema for order tracking", "I need a flow for cart recovery"

---

#### `bot-flow-platform-deploy`
Ships a designed LimeChat Bot Builder flow schema onto `automation.limechat.ai` via the flow-builder REST API — creates or updates the flow, PATCHes the full node/edge graph, verifies via GET, and publishes on approval. Auth via browser-extracted JWT.

**Trigger:** "ship this flow", "deploy the schema to salesdemo4", "push this flow JSON to the platform", "publish the ABSLI flow"

---

#### `bot-flow-quality-review`
Audits the quality of an existing LimeChat Bot Builder flow — structural, schema, UX, content, routing, and business-logic checks — and returns a prioritized defect list with specific fixes. Read-only; never writes back to the platform.

**Trigger:** "audit this flow", "review this bot", "what's wrong with this flow", "is this flow production-ready", "score this flow"

---

#### `bot-scoping`
Takes inputs about a GenAI bot project (BRD, TLDV recording, API docs, knowledge base) and produces two outputs: a Whimsical architecture diagram showing the full 4-level agent hierarchy (Bot Brain → Agents → Tasks → Flows), and a comprehensive PRD Word document covering all functional cases, API integrations, edge cases, and UX requirements.

**Trigger:** "scope a bot", "create a bot PRD", "design an AI agent", "build a chatbot spec", "define bot architecture", "turn this BRD into a bot design", "scope this use case"

---

#### `bot-test-runner`
Live bot testing skill for LimeChat widget bots. Full flow: scope collection → context ingestion (BRD, Whimsical flow, KB, API docs) → 3-layer test generation (BRD compliance + process flow + scenarios) → live API execution → KB-grounded evaluation → multi-section structured report. Generates tests for flows that can't be executed (OTP, payment, WhatsApp) and marks them as SKIPPED with retest instructions.

**Trigger:** "test the bot", "run bot tests", "QA this bot", "test the ABSLI bot", "run test cases on the widget", "run a bot audit"

---

#### `bot-conversation-auditor`
Audits LimeChat CRM conversations against a stated use case. Fetches real conversations via the LimeChat API, scores each one on resolution, efficiency, bot performance, agent performance, SOP adherence, customer sentiment, and use-case fit. Exports a scored XLSX with per-conversation and summary insight sheets.

**Trigger:** "audit conversations", "analyse support chats", "QA the bot on [account]", "how is the bot performing on [inbox]"

---

#### `limechat-web-inbox-creator`
Creates a new Web inbox on a LimeChat account and returns the widget token + test link via the LimeChat API.

**Trigger:** "create a web inbox", "get the widget id", "get the widget token", "give me a test link for the widget", "spin up an inbox on [account]"

---

### Outbound & Prospecting

#### `outbound-play`
End-to-end outbound pipeline that chains signal detection → Apollo prospect discovery → AI-personalized messaging → Gmail draft creation → HubSpot CRM logging → Slack notification in one automated workflow.

**Trigger:** "run a play on these companies", "prospect and draft outreach for X", "run the pipeline", "signal to outreach", "full outbound on [companies]"

---

#### `apollo-prospect-research`
Apollo-powered prospect research. Searches Apollo for senior marketing/CX/digital leaders at target companies, scores them for LimeChat relevance, enriches the top 10 per company with full contact details, and outputs a ready-to-use prospect XLSX with one sheet per company.

**Trigger:** "find prospects at these companies", "research these accounts", "who should I talk to at [companies]", "build a prospect list"

---

#### `ai-sdr-messages`
AI SDR weekly message generation. Reads the BitScale contact sheet + industry research + message templates from the AI SDR folder, and produces a fully personalised message set (email, LinkedIn, WhatsApp, call brief) for every contact.

**Trigger:** "generate messages for my SDR campaign", "personalise outreach for these contacts", "run the SDR messages", "create cadence messages"

---

#### `job-intent-monitor`
Finds people at target companies who are actively looking for a new job or are strong sales performers worth headhunting. Combines Apollo (employee discovery + employment history) and Exa (live intent + performance signals) to produce a ranked XLSX with three views — Best Bets, High Performers, and Intent Signals.

**Trigger:** "who's looking for a job at X", "find people open to work", "run job intent check", "find top sales performers at X"

---

#### `account-quality-check`
Audits a list of target companies (from an XLSX file) for data quality, correct vertical classification, Bangalore HQ confirmation, scale qualification, and LimeChat relevance — using independent web research as the verification source.

**Trigger:** "audit this list", "quality check these companies", "verify the companies", "run QC on the list"

---

### Document & File Utilities

#### `docx`
Creates, reads, edits, and manipulates Word documents (.docx files). Handles professional formatting including tables of contents, headings, page numbers, letterheads, tracked changes, and image insertion.

**Trigger:** "Word doc", "word document", ".docx", "report", "memo", "letter", "template"

---

#### `pdf`
Comprehensive PDF toolkit — extract text/tables, create new PDFs, merge/split, rotate pages, add watermarks, fill forms, encrypt/decrypt, extract images, and OCR scanned PDFs.

**Trigger:** "PDF", ".pdf", "extract", "merge", "split", "form", "scan"

---

#### `pptx`
Handles all PowerPoint (.pptx) operations — creating decks, reading/parsing existing files, editing, combining, splitting, working with templates, speaker notes, and comments.

**Trigger:** "deck", "slides", "presentation", ".pptx", any reference to a PowerPoint file

---

#### `xlsx`
Handles all spreadsheet operations — open, read, edit, fix, create, convert, or clean .xlsx, .xlsm, .csv, and .tsv files. Covers formulas, formatting, charts, and data cleaning.

**Trigger:** any spreadsheet file by name or path, "xlsx", "spreadsheet", tabular data cleanup

---

#### `townhall-deck`
Builds a LimeChat company town hall PowerPoint deck from scratch through a structured 4-step workflow — template analysis, content gathering, outline review, and PPTX generation.

**Trigger:** "create the town hall deck", "build the all-hands slides", "generate the monthly deck"

---

### Platform Utilities

#### `schedule`
Creates scheduled tasks that can run on demand or automatically on an interval.

**Trigger:** "schedule this", "run every morning", "automate this task"

---

#### `skill-creator`
Creates new skills, modifies and improves existing skills, and measures skill performance. Handles skill evals, variance analysis, and description optimization for better trigger accuracy.

**Trigger:** "create a skill", "edit this skill", "optimize a skill", "run evals on this skill"

---

#### `setup-cowork`
Guided Cowork setup — installs a matching plugin, walks through trying a skill, and connects tools.

**Trigger:** "set up Cowork", "install a plugin", "get started", "connect my tools"

---

#### `change-workspace`
Changes the working folder for a Cowork project and optionally migrates existing files from the old folder to the new one.

**Trigger:** "change the working folder", "switch the project folder", "update working directory", "move project to new folder"

---

## Apollo

Skills powered by the Apollo.io API for lead enrichment and prospecting.

#### `enrich-lead`
Instant lead enrichment. Drop a name, company, LinkedIn URL, or email and get the full contact card with email, phone, title, company intel, and next actions.

**Usage:** `/enrich-lead [name, company, LinkedIn URL, or email]`

---

#### `prospect`
Full ICP-to-leads pipeline. Describe your ideal customer in plain English and get a ranked table of enriched decision-maker leads with emails and phone numbers.

**Usage:** `/prospect [describe your ideal customer]`

---

#### `sequence-load`
Finds leads matching criteria and bulk-adds them to an Apollo outreach sequence. Handles enrichment, contact creation, deduplication, and enrollment in one flow.

**Usage:** `/sequence-load [targeting criteria + sequence name]`

---

## Common Room

Skills powered by Common Room for account intelligence and signal-based outreach.

#### `account-research`
Researches a company using Common Room data — signals, engagement activity, firmographics, and key contacts.

**Trigger:** "research [company]", "tell me about [domain]", "pull up signals for [account]"

---

#### `contact-research`
Researches a specific person using Common Room data — engagement history, intent signals, and warm lead scoring.

**Trigger:** "who is [name]", "look up [email]", "research [contact]", "is [name] a warm lead"

---

#### `call-prep`
Prepares for a customer or prospect call using Common Room signals — recent activity, open tasks, key talking points, and risk flags.

**Trigger:** "prep me for my call with [company]", "what should I know before talking to [company]"

---

#### `compose-outreach`
Generates personalized outreach messages using Common Room signals — email, LinkedIn, and other channels with context-aware personalization.

**Trigger:** "draft outreach to [person]", "write an email to [name]", "compose a message for [contact]"

---

#### `prospect`
Builds targeted account or contact lists using Common Room's Prospector based on firmographic criteria, hiring signals, and engagement patterns.

**Trigger:** "find companies that match [criteria]", "build a prospect list", "find contacts at [type of company]"

---

#### `weekly-prep-brief`
Generates a comprehensive weekly briefing for all external calls in the next 7 days — account context, signals, and suggested agendas for each meeting.

**Trigger:** "weekly prep brief", "prepare my week", "what calls do I have this week", "Monday prep"

---

## Cowork Plugin Management

Skills for building and customizing Claude Cowork plugins.

#### `create-cowork-plugin`
Guides users through creating a new Cowork plugin from scratch — scaffolding, skill definitions, MCP connections, and packaging into a `.plugin` file.

**Trigger:** "create a plugin", "build a plugin", "make a new plugin", "scaffold a plugin"

---

#### `cowork-plugin-customizer`
Customizes an existing Claude Cowork plugin for a specific organization's tools and workflows — adjusting skill triggers, connector settings, and configuration.

**Trigger:** "customize plugin", "configure plugin", "tailor plugin", "adjust plugin settings"

---

## Enterprise Search

Skills for searching and synthesizing information across all connected sources (Slack, email, Notion, Drive, etc.).

#### `search`
Searches across all connected sources in one query — finds decisions, documents, and discussions that could live in chat, email, cloud storage, or a project tracker.

**Usage:** `/search <query>`

---

#### `digest`
Generates a daily or weekly digest of activity across all connected sources — mentions, action items, decisions, and document updates grouped by project.

**Usage:** `/digest [--daily | --weekly | --since <date>]`

---

#### `knowledge-synthesis`
*(Internal skill)* Combines search results from multiple sources into coherent, deduplicated answers with source attribution, confidence scoring based on freshness and authority.

---

#### `search-strategy`
*(Internal skill)* Query decomposition and multi-source search orchestration — breaks natural language questions into targeted searches per source and ranks results by relevance.

---

#### `source-management`
*(Internal skill)* Manages connected MCP sources for enterprise search — detects available sources, guides connecting new ones, and handles source priority and rate limits.

---

## Google Workspace Setup

Skills for connecting Google Workspace services (Sheets, Gmail, Drive, Calendar) to Claude.

#### `gws-setup`
Installs and configures the Google Workspace CLI (`gws`) and wires it up as a working MCP server so Claude can read and write Google Sheets, Gmail, Drive, and other Workspace services directly. Claude handles the entire setup autonomously — the user only needs to click Allow in a browser popup and restart Claude at the end. No terminal, no code pasting.

**What gets set up:**
- `gws` CLI installed on the user's Mac
- Google account authenticated and authorised for selected services
- A local MCP server (`~/gws-sheets-mcp/`) registered with Claude
- 4 tools available: read a sheet, write to cells, append rows, list tabs

**Trigger:** "set up gws", "connect my Google account to Claude", "I want Claude to read my sheets", "install the Google Workspace MCP", "how do I use Google Sheets with Claude", "get gws working", "connect my Google Drive", "I want Claude to access Gmail"

---

## Marketing

Skills for marketing planning, content creation, and performance analysis.

#### `draft-content`
Drafts marketing content across channels — blog posts, social media, email newsletters, landing pages, press releases, and case studies — with channel-specific formatting and SEO recommendations.

**Usage:** `/draft-content <content type and topic>`

---

#### `content-creation`
*(Internal skill)* Multi-channel content drafting with SEO-optimized copy, headline options, and calls to action. Used by other marketing skills.

---

#### `campaign-plan`
Generates a full campaign brief with objectives, audience, messaging, channel strategy, content calendar, and success metrics. Produces week-by-week calendars with dependencies.

**Usage:** `/campaign-plan <campaign objective or product>`

---

#### `email-sequence`
Designs and drafts multi-email sequences with full copy, timing, branching logic, exit conditions, and performance benchmarks. Covers onboarding, lead nurture, re-engagement, win-back, and launch flows.

**Usage:** `/email-sequence [sequence type]`

---

#### `competitive-brief`
Researches competitors and generates a positioning and messaging comparison with content gaps, opportunities, and threats. Useful for sales battlecards and finding unclaimed positioning angles.

**Usage:** `/competitive-brief <competitor or market segment>`

---

#### `brand-review`
Reviews content against your brand voice, style guide, and messaging pillars — flags deviations by severity with specific before/after fixes. Also screens for unsubstantiated claims and legal flags.

**Usage:** `/brand-review <content to review>`

---

#### `performance-report`
Builds a marketing performance report with key metrics, trend analysis, wins and misses, and prioritized optimization recommendations. Produces executive summaries with next-period priorities.

**Usage:** `/performance-report <time period or campaign>`

---

#### `seo-audit`
Runs a comprehensive SEO audit — keyword research, on-page analysis, content gaps, technical checks, and competitor comparison. Outputs a prioritized action plan split into quick wins and strategic investments.

**Usage:** `/seo-audit <url or topic> [audit type]`

---

## Productivity

Skills for personal task management and working memory.

#### `start`
Initializes the productivity system and opens the dashboard. Use when setting up for the first time, bootstrapping working memory from an existing task list, or decoding internal shorthand (nicknames, acronyms, project codenames).

**Trigger:** "start productivity", "open my dashboard", "set up my tasks"

---

#### `update`
Syncs tasks and refreshes memory from current activity — pulls new assignments from project trackers into TASKS.md, triages stale or overdue tasks, and catches todos buried in chat and email.

**Usage:** `/update [--comprehensive]`

---

#### `task-management`
*(Internal skill)* Simple task management using a shared TASKS.md file. Handles adding, completing, and tracking tasks and commitments.

---

#### `memory-management`
*(Internal skill)* Two-tier memory system (CLAUDE.md for working memory, `memory/` directory for full knowledge base) that decodes shorthand, acronyms, nicknames, and internal language.

---

## Sales

Skills for the full sales workflow — from research and outreach to pipeline management and forecasting.

#### `account-research`
Researches a company or person and delivers actionable sales intel. Works standalone with web search, supercharged when enrichment tools or a CRM are connected.

**Trigger:** "research [company]", "look up [person]", "intel on [prospect]", "tell me about [company]"

---

#### `call-prep`
Prepares for a sales call with account context, attendee research, and a suggested agenda. Works standalone with user input and web research, supercharged with CRM and transcript integrations.

**Trigger:** "prep me for my call with [company]", "call prep [company]", "get me ready for [meeting]"

---

#### `call-summary`
Processes call notes or a transcript — extracts action items, drafts a follow-up email, generates an internal summary, and captures objections and next steps.

**Usage:** `/call-summary <call notes or transcript>`

---

#### `draft-outreach`
Researches a prospect then drafts personalized outreach. Uses web research by default, supercharged with enrichment tools and CRM data.

**Trigger:** "draft outreach to [person/company]", "write cold email to [prospect]", "reach out to [name]"

---

#### `competitive-intelligence`
Researches competitors and builds an interactive battlecard — outputs an HTML artifact with clickable competitor cards and a comparison matrix.

**Trigger:** "competitive intel", "research competitors", "how do we compare to [competitor]", "battlecard for [competitor]"

---

#### `create-an-asset`
Generates tailored sales assets (landing pages, decks, one-pagers, workflow demos) from deal context. Describe the prospect, audience, and goal — get a polished, branded asset ready to share.

**Trigger:** "create a sales asset", "build a one-pager for [company]", "make a demo page"

---

#### `daily-briefing`
Starts the day with a prioritized sales briefing. Works standalone when meetings and priorities are provided, supercharged with calendar, CRM, and email integrations.

**Trigger:** "morning briefing", "daily brief", "what's on my plate today", "start my day"

---

#### `forecast`
Generates a weighted sales forecast with best/likely/worst scenarios, commit vs. upside breakdown, and gap analysis against quota.

**Usage:** `/forecast <period>`

---

#### `pipeline-review`
Analyzes pipeline health — prioritizes deals, flags risks, and generates a weekly action plan. Identifies stale opportunities, hygiene issues, and single-threaded deals.

**Usage:** `/pipeline-review <segment or rep>`

---

## Slack by Salesforce

Skills for Slack messaging and search.

#### `slack-messaging`
Guidance for composing well-formatted, effective Slack messages using mrkdwn syntax — covers formatting conventions, notification best practices, and message structure.

---

#### `slack-search`
Guidance for effectively searching Slack to find messages, files, channels, and people — covers search operators, filters, and search strategies.

---

## WhatsApp (WAHA)

Skills for WhatsApp automation via the self-hosted WAHA API.

#### `whatsapp-setup`
Sets up a self-hosted WhatsApp API using WAHA and Docker. Handles fresh installs and reconnection flows (scanning QR code, relinking disconnected sessions).

**Trigger:** "set up WhatsApp", "install WAHA", "connect my WhatsApp", "scan QR code", "WAHA is down"

---

#### `whatsapp-send`
Sends a WhatsApp message to any contact via the self-hosted WAHA API.

**Trigger:** "send a WhatsApp to", "message X on WhatsApp", "ping X on WhatsApp", "drop a WhatsApp to"

---

#### `whatsapp-dm-summary`
WhatsApp daily digest via WAHA — reads all personal DMs and group chats from the last 24h, presents them in two separate sections, flags messages needing replies, and posts to Slack DM.

**Trigger:** "what happened on WhatsApp", "any WhatsApp messages?", "WhatsApp summary", "catch me up on WhatsApp"

---

## Onboarding Ops

Skills for managing enterprise customer onboarding — tracking account status, drafting MoMs, surfacing call intel, and notifying the team.

#### `onboarding-tracker-updater`
Reads the Enterprise Onboarding & Account Tracker spreadsheet and updates it with the latest status, milestones, and blockers for each active onboarding account.

**Trigger:** "update the onboarding tracker", "sync onboarding status", "refresh the tracker", "mark [account] as [status]"

---

#### `onboarding-daily-run`
Daily onboarding ops run — scans all active accounts, surfaces blockers and at-risk accounts, checks for overdue tasks, and posts a structured digest to the relevant Slack channel.

**Trigger:** "run the onboarding daily check", "onboarding status update", "what's at risk in onboarding", "daily onboarding run"

---

#### `onboarding-mom-drafter`
Drafts a Minutes of Meeting (MoM) document after an onboarding call — structured with attendees, decisions made, action items with owners, and next meeting date.

**Trigger:** "draft the MoM for [account]", "write up the onboarding call notes", "create MoM after call", "onboarding call summary for [customer]"

---

#### `onboarding-slack-notifier`
Sends structured Slack notifications for onboarding milestones, blockers, and escalations to the relevant channels — go-live alerts, blocker pings, and weekly health summaries.

**Trigger:** "notify the team about [account] go-live", "post onboarding update to Slack", "send blocker alert for [customer]", "post weekly onboarding health"

---

#### `onboarding-call-intel`
Extracts structured intelligence from onboarding calls — technical blockers, customer sentiment, action items, scope changes, and escalation signals. Feeds directly into the tracker and MoM.

**Trigger:** "pull intel from the [account] onboarding call", "what came up in the [customer] call", "extract action items from onboarding call", "analyse the onboarding call for [account]"

---

## TLDV

Skills for extracting and distributing call intelligence from TLDV meeting recordings.

#### `tldv-call-summary`
Daily TLDV call intelligence digest. Fetches all external meetings from the previous day via the TLDV API, classifies them into Sales and Implementation tracks, extracts structured intelligence (pain points, objections, blockers, sentiment, action items), and posts a clean digest to `#aniket-daily-digest` on Slack. Runs every morning at 7:45am IST.

**Trigger:** "what happened on calls yesterday", "summarise my sales calls", "any blockers from implementation calls", "check TLDV", "run the call summary", "how did the team do on calls"

**Output format:** Slack post with Sales Calls (deal stage, risk signal, competitors, next steps) and Implementation Calls (status, blockers, customer sentiment, escalation risk) sections, followed by cross-call patterns and flags.

---

## Repository Structure

```
Skills/
├── anthropic-skills/       # LimeChat-specific ops, content, bot, and outbound skills
├── apollo/                 # Apollo.io lead enrichment and prospecting
├── common-room/            # Common Room account intelligence
├── cowork-plugin-management/  # Plugin creation and customization
├── enterprise-search/      # Cross-source search and synthesis
├── gws-setup/              # Google Workspace CLI install and MCP wiring
├── marketing/              # Campaign, content, SEO, and brand skills
├── onboarding-skills/      # Enterprise customer onboarding ops
├── productivity/           # Task management and working memory
├── sales/                  # Full sales workflow skills
├── slack-by-salesforce/    # Slack messaging and search
├── tldv/                   # TLDV call intelligence and digests
└── waha-whatsapp/          # WhatsApp via WAHA self-hosted API
```

Each skill folder contains a `SKILL.md` with the full skill prompt, trigger definitions, and execution logic.
