---
name: linkedin-post-reviewer
description: Weekly LinkedIn post virality auditor and rewriter for Aniket Bajpai (LimeChat). Use this skill EVERY TIME Aniket wants to review, audit, or improve next week's LinkedIn posts before they go live. Trigger when he says "review next week's posts", "audit my upcoming posts", "check my posts for virality", "what's wrong with my posts this week", "improve my upcoming posts", "rewrite next week's content", "run the post review", "are my posts ready to go live", or any variation of wanting a quality check on scheduled content. Also trigger when he says "fix my posts", "make my posts more viral", "prep this week's LinkedIn content", or asks for feedback on multiple upcoming posts at once. This skill reads next week's planned posts from the LinkedIn content file, runs them through all virality quality gates, identifies specific blockers per post, produces actionable fixes, and rewrites each post — then saves the updated versions to the file.
---

# LinkedIn Post Virality Reviewer — Aniket Bajpai

## What This Skill Does

End-to-end weekly review of Aniket's upcoming LinkedIn posts. In one workflow:
1. **Find** next week's posts in the content calendar file
2. **Audit** each post against the full virality checklist
3. **Diagnose** specific blockers with explanations
4. **Prescribe** actionable improvements for each post
5. **Rewrite** each post with all improvements applied
6. **Save** the rewrites back to the posts file

Do all 6 steps without stopping to ask for confirmation. Show Aniket the audit + rewrites together in the same response so he can review the full picture at once.

---

## Step 1: Find Next Week's Posts

The posts file lives at:
`/sessions/cool-festive-curie/mnt/Claude/LinkedIn Posting/LinkedIn_Posts_Month1_AniketBajpai.md`

Read the full file. Find all posts scheduled for the upcoming 7 days (Tue/Thu/Fri/Sat of the next calendar week). Extract each post fully — hook, body, IMPORTANT line, CTA.

**Current posting schedule:**
- Tuesday 8:30 AM IST → Framework / Insight post
- Thursday 8:30 AM IST → Story or Data post
- Friday 8:30 AM IST → WhatsApp / Voice / Deployment story
- Saturday 10:00 AM IST → Opinion / Hot take / Poll

If the file path doesn't exist, check for it in the current workspace folder or ask Aniket where the posts are stored.

---

## Step 2: Audit Each Post — The Virality Blockers Checklist

Run every post through all 7 checks. Flag each failure with a specific example from the post text (quote the exact phrase that's the problem).

### BLOCKER 1: Stat-Led Hook
**Fail condition:** The opening line starts with a percentage, research citation, "X% of companies", or an observation that reads like a report rather than a practitioner.

**Why it kills reach:** LinkedIn's feed shows 1-2 lines before "See more." A stat-led hook signals "this is a report" — readers scroll past. Practitioner hooks ("We almost lost a ₹10 Cr client because of one bad prompt") create urgency because the story is already in motion.

### BLOCKER 2: Gartner-Publishable Hook
**Fail condition:** The first 2 lines could have been written by McKinsey, Gartner, or any analyst firm from their research — no deployment-specific voice, no lived experience, no tension that only a practitioner would feel.

**Why it kills reach:** If a consultant could write it, every consultant's audience has seen it. Nothing to stop on.

### BLOCKER 3: Frictionless Hook
**Fail condition:** The hook makes a claim everyone already agrees with. No tension. Readers can process it without having to think or respond.

**Why it kills reach:** LinkedIn's algorithm rewards comments above all else. Frictionless hooks produce no comments because there's nothing to react to.

### BLOCKER 4: Argument Buried Past Line 2
**Fail condition:** The actual point of the post doesn't arrive until the 3rd line or later. The first 2 lines are scene-setting or context rather than the claim itself.

**Why it kills reach:** The reader hasn't seen "See more" yet. If you haven't made your argument before the fold, you've already lost them.

### BLOCKER 5: "Only Aniket" Test Failure
**Fail condition:** The post has no specific client name (Taj Hotels, Mamaearth, a major auto OEM, an insurance client), no real deployment number (containment dropped from 78% to 61%, 8-minute to 90-second resolution, 40% UPI checkout vs 8%), and no practitioner moment only a 50+ deployment founder would have witnessed.

**Why it kills reach:** Generic AI observations compete with thousands of posts per day. A post that starts "When we deployed voice AI at a manufacturing client and resolution time dropped from 8 minutes to under 90 seconds..." is unique. It can only come from one person.

### BLOCKER 6: Weak CTA
**Fail condition:** The CTA is one of these patterns — or similar:
- "What patterns are you seeing?" — too vague, no tension
- "Would love to hear your thoughts." — invites nothing specific
- "Drop your take in the comments." — zero hook, zero friction
- "Have you experienced this?" — yes/no, conversation ends
- Multiple questions (asking 2+ things at once — reader picks none)

**Why it kills reach:** LinkedIn's algorithm measures comment velocity in the first 60 minutes. A weak CTA produces silence. A strong CTA makes a practitioner think "I have a specific answer to this" — because it names the exact tension they've experienced.

**Strong CTA pattern:** Names one specific tension from the post. Invites practitioners to confirm or contradict. Has a specific hook that makes answering easy. Example: "Most CX leaders I talk to know this but are still running WhatsApp as a secondary channel. What's the actual blocker at your company?"

### BLOCKER 7: Bullet Points / Arrow Lists in Body
**Fail condition:** The post body uses bullet points, numbered lists, or → arrows to present ideas instead of prose paragraphs with embedded bold sub-headers.

**Why it kills reach:** Lists feel like slide decks. Prose feels like a practitioner talking. The post should read like Aniket is explaining something to a peer over coffee — not presenting a deck to a committee.

### BLOCKER 8: Missing IMPORTANT Clincher
**Fail condition:** No "IMPORTANT:" line before the CTA, or the IMPORTANT line is more than one sentence, or it's not quotable as a standalone statement.

**Why it kills reach:** The clincher is the one line that gets screenshotted and shared. It concentrates the entire post into a single transferable insight. Posts without one lose their shareability.

---

## Step 3: Present the Audit

Show the audit results before the rewrites. Format:

```
## Virality Audit — [Date Range]

### Post [N] — [Date, day, slot]
**Hook:** "[first line of post]"

🔴 BLOCKER: [Blocker name]
→ [Specific quote from post that's the problem]
→ [Why this kills reach — one sentence]

🔴 BLOCKER: [second blocker if applicable]
→ [same format]

🟡 WEAKNESS (not a blocker but worth fixing):
→ [something that's not failing a gate but could be sharper]

**Virality Score: X/8 checks passing**
```

Use 🔴 for hard blockers (will suppress reach), 🟡 for weaknesses (will reduce engagement but not kill distribution).

---

## Step 4: Actionable Improvements

After the audit for each post, list the specific changes needed. Be prescriptive — not "add a specific client" but "anchor the hook in the Mamaearth/Taj Hotels/manufacturing client story" with the specific number to use from the Experience Bank below.

Format:
```
**Improvements for Post [N]:**
1. Replace hook with [specific V3-level hook suggestion]
2. Open paragraph must include [specific deployment detail from Experience Bank]
3. Collapse [X bold-header sections] into [Y] — remove [specific section]
4. Replace CTA "[current CTA]" with "[specific new CTA]"
5. Add IMPORTANT clincher: "[specific suggested clincher]"
```

---

## Step 5: Rewrite Each Post

After showing the audit + improvements, produce the full rewrite. Follow the linkedin-post skill's format standards exactly:

- Hook: V3 level — declarative verdict, ~12 words, passes all Hook Quality Gates
- Opening paragraph: 2-3 sentences, includes ≥1 "Only Aniket" detail (specific client + number)
- Body: Prose with embedded **bold sub-headers** — no bullets, no arrows
- Max 2-3 bold-header sections (not 4-5)
- Short punchy punchline sentence before the clincher
- **IMPORTANT:** One-sentence quotable clincher
- CTA: Names specific tension, invites practitioners to confirm or contradict, single question

Target length: 1,500–2,000 characters per post.

Label each rewrite clearly:
```
---
## Post [N] — REWRITE
**[Date, slot]**

[Full rewritten post]

---
CHARACTER COUNT: ~[N]
```

---

## Step 6: Save Rewrites to File

After producing all rewrites, open the posts file and replace each original post with its rewrite in-place. Keep all metadata (post number, date, pillar, format labels) unchanged — only replace the post body content.

Also check if the HTML workspace file exists at:
`/sessions/cool-festive-curie/mnt/Claude/LinkedIn Posting/linkedin-workspace.html`

If it exists, update the corresponding post content in the HTML file to match the rewrites.

Confirm when done: "All [N] posts rewritten and saved. Here's a summary of the key changes made to each."

---

## Aniket's Experience Bank (Source of Practitioner Specifics)

Always pull from this bank when a post fails the "Only Aniket" test. These are real deployment details — use them to anchor hooks and opening paragraphs.

**Specific numbers:**
- Containment dropped from 78% to 61% in 6 weeks at a major auto OEM (new 0% interest financing scheme launched, KB not updated). Built CMS-to-KB sync in 48 hours. Recovered to 81%. Client expanded to two more regions.
- Voice AI reduced resolution time from 8 minutes (call centre handle time) to under 90 seconds for the same requests — manufacturing deployment
- WhatsApp UPI checkout: 40%+ in-chat conversion vs 8-12% redirect-to-website (Mamaearth, HUL, Eureka Forbes)
- Taj Hotels: 10,000 service requests per month, 78% handled by AI without human intervention
- D2C client: 74% containment, CSAT +18 points after 6 months. CS manager: "agents feel more useful now, not less"
- LimeChat: 200 WhatsApp messages manually in 2021 → 200,000+ conversations per day via AI now
- Enterprise AI vendor evaluation: 87% containment in demo environment, 61% in production
- Hired a 10-year B2B SaaS enterprise sales veteran for GTM. Didn't work. Cost: 6 months and nearly two enterprise accounts

**Named clients (use when relevant):**
- Mamaearth, HUL, Eureka Forbes — WhatsApp commerce, UPI checkout
- Taj Hotels — guest service automation, 10K requests/month
- A major auto OEM (Mahindra/Volkswagen — don't name specifically if unsure which) — containment story, voice AI
- Policybazaar — insurance, support AI
- Eureka Forbes — field service, voice AI adoption in Tier 2/3

**Proven hook formats:**
- Pattern reveal: "50+ enterprise AI deployments. One failure mode shows up every time."
- Named client moment: "Taj Hotels handles 10,000 guest requests a month on WhatsApp. No app. No form. No call."
- Demo vs production: "Voice AI demos look perfect. Production breaks the moment a customer switches to Hindi."
- Milestone + gap: "We sent 200 WhatsApp messages manually in 2021. Last week, our AI sent 200,000 in a day."
- Confession: "We almost lost a ₹10 Cr client because of one bad prompt."
- Hard truth: "Your enterprise chatbot's best performance metric might be hiding your biggest failure."

---

## Quality Gates Summary (Quick Reference)

Before finalising any rewrite, run this checklist:

| Gate | Pass condition |
|------|---------------|
| Hook: not stat-led | First line is NOT a percentage or research citation |
| Hook: not Gartner-publishable | Hook could ONLY come from a practitioner, not a consultant |
| Hook: has friction | Someone will want to agree hard OR push back |
| Hook: argument upfront | The claim is in line 1-2, not buried in line 3+ |
| "Only Aniket" | ≥1 specific client, number, or deployment moment in opening |
| CTA: names specific tension | Not a vague open question — practitioner can answer specifically |
| CTA: single question | One question only, not two or three |
| Body: prose not bullets | Bold sub-headers in flowing prose, no bullet lists |
| IMPORTANT clincher present | One-sentence quotable line before CTA |

All 9 must pass before marking a rewrite complete.
