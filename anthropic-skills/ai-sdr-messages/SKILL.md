---
name: ai-sdr-messages
description: >
  AI SDR weekly message generation for Aniket Bajpai at LimeChat. Use this skill EVERY TIME
  Aniket wants to generate, refresh, or personalise outreach messages for his sales cadence.
  Trigger when he says "generate messages for my SDR campaign", "personalise outreach for these contacts",
  "run the SDR messages", "create cadence messages", "write outreach for [company/list]",
  "refresh my SDR templates", or uploads a BitScale export and asks for messages.
  This skill reads the BitScale contact sheet + industry research + message templates from the
  AI SDR folder, and produces a fully personalised message set (email, LinkedIn, WhatsApp, call brief)
  for every contact — ready to drop into the cadence tracker.
---

# AI SDR — Weekly Message Generation Skill

This skill generates personalised, channel-specific outreach messages for every contact in Aniket's
BitScale export. It runs weekly (or per new campaign) and outputs a ready-to-use message block for
each contact across all 4 channels.

---

## Inputs — Read These First

Before generating any messages, read all of the following from the AI SDR folder:

1. **BitScale export** → `AI SDR/inputs/bitscale_export.xlsx` (or whatever sheet Aniket uploaded)
   - Extract: First Name, Last Name, Company, Role, Email, LinkedIn URL, Phone, WhatsApp

2. **Industry research** → `AI SDR/inputs/research/` (read the most recently modified file)
   - Extract: target pain points, value props to emphasise, proof points, tone

3. **All 4 templates** → `AI SDR/inputs/templates/`
   - `email_template.md`
   - `linkedin_template.md`
   - `whatsapp_template.md`
   - `call_script.md`

4. **Existing cadence tracker** → `AI SDR/cadence/cadence_tracker.xlsx`
   - Check which contacts already have messages drafted (skip them unless Aniket asks to refresh)

---

## Personalization Logic

For each contact, generate messages by combining:
- Their **role** → adjust pain point framing (CX Head vs. CMO vs. CTO gets different angles)
- Their **company** → look for signals: size, industry, recent news if available in research doc
- Their **industry** → pick the most relevant proof point/customer reference
- The **campaign tone** from the research doc (formal / conversational / technical)

Personalization depth per channel:
| Channel | What to personalize |
|---|---|
| Email | Subject line + 1-line company observation + relevant customer reference |
| LinkedIn | 1 specific thing from their profile/company in the connection note |
| WhatsApp | Industry-relevant outcome stat |
| Call brief | Opener + 2 discovery questions + 1 proof point matched to their sector |

---

## Output Format

For each contact, generate a message block in this exact structure:

```
---
CONTACT: [Full Name] | [Role] | [Company]
---

EMAIL SUBJECT: [subject line]

EMAIL BODY:
[full email text]

---

LINKEDIN NOTE:
[connection request note — under 300 chars]

---

WHATSAPP:
[WhatsApp message]

---

CALL BRIEF:
Opener: [opener line]
Discovery Q1: [question]
Discovery Q2: [question]
Proof Point: [relevant stat/customer]
The Ask: [closing line]

---
```

---

## Writing the cadence tracker

After generating all messages:
1. Open `AI SDR/cadence/cadence_tracker.xlsx`
2. For each contact, paste their messages into the appropriate draft columns
3. Set `Cadence Day` = 0, `Status` = `ready`
4. Save the tracker

---

## Output file

Also save a human-readable version of all generated messages to:
`AI SDR/logs/messages_[YYYY-MM-DD].md`

This gives Aniket a clean file to review all drafts before approving the cadence launch.

---

## Quality checks before finishing

- Every email must have a personalised first line (not generic)
- No two LinkedIn notes should be identical
- Call briefs must reference a proof point from the correct industry vertical
- WhatsApp must be under 3 sentences
- Flag any contacts where personalization data is too sparse (e.g., no company info)

---

## Final step

Tell Aniket:
- How many contacts were processed
- How many already had drafts (skipped)
- Any contacts flagged for thin data
- Where to find the review file: `AI SDR/logs/messages_[date].md`
- Prompt: "Review the drafts, then say **'Start cadence'** and I'll launch Day 1 for all ready contacts."
