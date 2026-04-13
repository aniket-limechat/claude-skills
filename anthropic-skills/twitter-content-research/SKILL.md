---
name: twitter-content-research
description: Twitter/X viral content researcher for Aniket Bajpai (LimeChat). Use EVERY TIME Aniket wants to find viral tweets, research what's working on Twitter/X, or get tweet inspiration for LinkedIn. Trigger on "find viral tweets", "what's trending on Twitter", "run the Twitter research", "what's working on X", "Twitter content ideas", "check Twitter for my pillars", "viral tweets this week", "social media research", "what are people tweeting about AI agents", or any cross-platform content inspiration request. Searches X.com with min_faves:100 across all 7 content pillars, filters for enterprise adoption discourse (excludes interview prep, tutorials, certifications), and outputs an .xlsx with verified engagement data + LinkedIn post angles.
---

# Twitter/X Viral Content Research — Aniket Bajpai

## Purpose

Find the highest-performing Twitter/X posts from the past 7 days that map to Aniket's 7 LinkedIn content pillars. Surface what's actually getting traction — the hooks, the angles, the formats — and translate them into LinkedIn post ideas Aniket can adapt with his practitioner lens.

The core insight: Twitter is where ideas break first. LinkedIn is where practitioners develop them. This skill bridges the two — it finds the raw signal on Twitter and shapes it into LinkedIn-ready angles grounded in Aniket's deployment experience.

---

## Aniket's 7 Content Pillars

Every search and every output maps back to these:

1. **Enterprise AI Systems** — How AI actually works (and breaks) in production. Deployment patterns, failure modes, architecture.
2. **WhatsApp-First India** — India's CX revolution on WhatsApp. WhatsApp calling as the future of AI-powered sales and CX.
3. **Builder's Playbook** — Lessons from 50+ AI agent deployments. What no consultant tells you.
4. **Voice AI Frontier** — Voice agents in enterprise, the spam collapse coming, WhatsApp calling as the answer.
5. **Team & Culture** — Behind-the-scenes of building a startup. Hiring, failures, culture, pivots.
6. **AI Reality Check** — Cutting through AI hype with practitioner truth.
7. **AI in My Life** — How Aniket uses AI in his daily work and inside LimeChat. Real experiments, real outcomes.

---

## The Research Process

### Step 1: Build search queries for each pillar

For each of the 7 pillars, construct 2-3 targeted searches. The goal is to find tweets with **100+ likes minimum** from the past 7 days.

**Search method: Twitter/X Advanced Search via Chrome**

Use the Claude in Chrome MCP tools to navigate to X.com's search. Twitter's advanced search supports the `min_faves:100` operator, which is the key to enforcing the engagement threshold. For each pillar, run searches directly on X.com using this format:

```
https://x.com/search?q={keywords} min_faves:100&f=top
```

The `&f=top` parameter sorts by relevance/engagement rather than recency.

**Pillar search queries (use these exact searches via Chrome → X.com):**

Use the `-interview -certification -course -tutorial -resume -hiring -leetcode -prep` exclusion operators to filter out educational/interview content. The goal is enterprise adoption discourse, practitioner war stories, and industry takes — NOT study guides, career advice, or certification hype.

**Pillar 1 — Enterprise AI Systems:**
- `enterprise AI production deployment -interview -certification -course min_faves:100`
- `"AI agents" failing OR broke OR broke production -interview -tutorial min_faves:100`
- `RAG production enterprise -interview -prep -course min_faves:100`
- `"deployed AI" OR "shipping AI" enterprise customers min_faves:100`

**Pillar 2 — WhatsApp-First India:**
- `WhatsApp business India AI min_faves:100`
- `WhatsApp automation enterprise India min_faves:100`
- `conversational commerce India WhatsApp min_faves:100`
- `WhatsApp API chatbot India brand min_faves:100`

**Pillar 3 — Builder's Playbook:**
- `"building AI agents" lessons OR learned OR mistake -interview -course min_faves:100`
- `"shipped" OR "deployed" AI agents learned -tutorial -certification min_faves:100`
- `"context engineering" OR "prompt engineering" agents production min_faves:100`

**Pillar 4 — Voice AI Frontier:**
- `"voice AI" agents OR calling OR phone -interview min_faves:100`
- `"voice agents" enterprise OR customer OR support min_faves:100`
- `"call center" AI replace OR transform min_faves:100`

**Pillar 5 — Team & Culture:**
- `"AI startup" OR "AI company" hiring OR team OR culture -jobs -apply min_faves:100`
- `founder lessons startup culture pivot -interview -prep min_faves:100`
- `"fewer engineers" OR "smaller team" AI -interview min_faves:100`

**Pillar 6 — AI Reality Check:**
- `"AI bubble" OR "AI overhyped" OR "AI won't" min_faves:200`
- `"AI agents" overhyped OR overrated OR reality min_faves:100`
- `AI demos vs production reality -interview -tutorial min_faves:100`

**Pillar 7 — AI in My Life:**
- `"how I use AI" -interview -tutorial -course min_faves:200`
- `"AI workflow" OR "AI daily" founder OR CEO OR builder min_faves:100`
- `"replaced with AI" OR "automated with AI" daily work min_faves:100`

**Step-by-step Chrome workflow for each search:**

1. Navigate to `https://x.com/search?q={URL-encoded query}&f=top` using the Chrome MCP `navigate` tool
2. Wait for results to load, then use `read_page` or `get_page_text` to extract the tweet content
3. For each tweet visible on the results page, extract:
   - Tweet text (full content)
   - Author handle and display name
   - **Exact engagement numbers**: likes, retweets, replies, bookmarks (these are visible on each tweet card)
   - Tweet URL
4. Only record tweets with **100+ likes** — this is a hard filter, no exceptions
5. If a pillar search returns fewer than 3 qualifying tweets, broaden the keywords (remove one qualifier) and re-search — but never lower the 100-like threshold

**Fallback if Chrome is unavailable:**
If the Chrome MCP is not connected, fall back to WebSearch with `site:x.com` queries. In this case, after collecting candidate URLs, use WebFetch on each tweet URL to verify engagement numbers. Only include tweets where you can confirm 100+ likes from the page content.

**Important search tips:**
- Run searches for all 7 pillars — don't skip any pillar
- Look for threads (multi-tweet posts) — these often contain the richest content and highest engagement
- Prioritise tweets from practitioners and builders, not news accounts or aggregators
- If a pillar is niche (e.g., WhatsApp-First India), try broader keyword variants before giving up
- Some pillars will naturally have fewer qualifying tweets — that's fine, quality over quantity

### Step 2: Verify engagement and extract data

This is non-negotiable: every tweet in the final output must have **verified engagement numbers**.

For each candidate tweet:
- Confirm likes >= 100 (from the tweet card data or page content)
- Record exact numbers: likes, retweets, replies, bookmarks
- Extract the full tweet text (not just the search snippet)
- Note the tweet date

If you cannot verify the engagement number for a tweet, exclude it.

### Step 3: Filter and rank

From all verified tweets across all pillars, apply these filters:

**Include if (ALL must be true):**
- 100+ likes confirmed
- The tweet is about **enterprise adoption, deployment, or industry discourse** — NOT about learning, interviews, certifications, or career advice
- The author appears to be a practitioner, builder, founder, or operator (not a news bot, aggregator, or "AI tips" account that reposts study guides)
- The tweet contains a hook, framework, contrarian take, or war story from real-world deployment that could be adapted for LinkedIn
- The tweet would resonate with Aniket's audience: CTOs, VPs of CX, Heads of Digital, founders, enterprise decision-makers

**Exclude if (ANY is true):**
- Fewer than 100 likes (hard cutoff — no exceptions)
- **Interview prep / career advice** — any tweet about "how to answer", "interview question", "if the interviewer asks", ML interview tips, resume advice, or job prep. These are educational content, not enterprise adoption discourse.
- **Certification / course promotion** — tweets about AWS certs, Google certs, online courses, "free GitHub repo with Q&As", study guides, or learning paths. We want practitioner insights, not study material.
- **Tutorial / how-to-learn content** — "bookmark this", "learn X in Y days", beginner guides, cheat sheets, or educational threads aimed at students/job seekers.
- Pure news/link sharing with no original commentary
- Promotional/sales tweets (product launches, "try our tool", engagement bait with "comment X to get Y")
- Tweets with no substantive content (memes without insight, one-word reactions)
- Duplicate content (same tweet showing up in multiple searches)
- Generic AI hype or doom content that has no enterprise/deployment angle

**The litmus test:** Would a CTO, VP of CX, or Head of Digital at an enterprise find this tweet interesting? If it's aimed at students, job seekers, or beginners — it doesn't belong here.

**Ranking criteria (in order of importance):**
1. Engagement — actual like count is the primary sort
2. Strength of the hook — could this opening line stop a LinkedIn scroller?
3. Practitioner depth — is this from someone who builds, not just comments?
4. Adaptability — can Aniket take this angle and add his enterprise deployment lens?
5. Freshness — prefer the past 3 days over 4-7 days ago

### Step 4: Generate LinkedIn post angles

For the top 3-5 tweets per pillar (or the best tweets overall, aiming for 15-25 total), generate a LinkedIn post angle for each:

**For each tweet, produce:**
- **Tweet summary**: 1-2 sentences on what the tweet says and why it's working
- **Aniket's angle**: How Aniket can take this idea and add his LimeChat/enterprise deployment perspective. What would he say differently? What deployment story connects?
- **Hook idea**: A V3-style hook (12 words max, declarative verdict) inspired by the tweet's angle but reframed for Aniket's voice
- **Why it'll work on LinkedIn**: 1 sentence on why this angle transfers from Twitter to LinkedIn

The goal is NOT to copy tweets. It's to identify the underlying insight or tension that's resonating and translate it through Aniket's practitioner lens.

### Step 5: Build the output spreadsheet

Create an .xlsx file with the following structure:

**Sheet 1: "Viral Tweets"** — All qualifying tweets

| Column | Content |
|--------|---------|
| A: Pillar | Which of the 7 pillars |
| B: Tweet Author | @handle + name |
| C: Tweet Text | Full text (or best available from search) |
| D: Tweet URL | Direct link to the tweet |
| E: Likes | Verified like count (must be >= 100) |
| E2: Retweets | Retweet count |
| E3: Replies | Reply count |
| F: Hook Strength | Rate 1-5 — how strong is the opening line? |
| G: Practitioner Depth | Rate 1-5 — is the author a builder/operator? |
| H: Adaptability | Rate 1-5 — how easily can Aniket adapt this? |
| I: Overall Score | Average of F, G, H |
| J: Date Found | Date of the search |

Sort by Overall Score descending within each pillar grouping.

**Sheet 2: "LinkedIn Angles"** — Post ideas inspired by the top tweets

| Column | Content |
|--------|---------|
| A: Pillar | Content pillar |
| B: Source Tweet | Brief description + URL |
| C: What's Working | Why this tweet got traction (the underlying tension/insight) |
| D: Aniket's Angle | How to adapt with his deployment experience |
| E: Hook Idea | V3-style hook — 12 words max, declarative |
| F: LimeChat Connection | Which deployment story or experience bank item connects |
| G: Format | Recommended LinkedIn post format (text/story/hot take/series) |
| H: Priority | High / Medium / Low — based on timeliness and fit |

**Sheet 3: "Pillar Coverage"** — Summary view

| Column | Content |
|--------|---------|
| A: Pillar | The 7 pillars |
| B: Tweets Found | Count of qualifying tweets |
| C: Top Theme | Dominant theme across tweets for this pillar |
| D: Content Gap | What's NOT being said on Twitter that Aniket could own |
| E: Best Opportunity | Single best LinkedIn post opportunity from this pillar |

### Step 6: Formatting the spreadsheet

Use openpyxl for creation. Apply these formatting rules:
- **Header row**: Bold, dark background (RGB: 44, 62, 80), white text, frozen panes
- **Pillar column**: Color-coded by pillar (assign a distinct fill color per pillar for easy scanning)
- **Score columns**: Conditional formatting — green for 4-5, yellow for 3, red for 1-2
- **Column widths**: Auto-fit to content, with Tweet Text and Aniket's Angle columns wider (40-50 chars)
- **Font**: Arial 10pt throughout
- **Alternating row shading**: Light grey for readability

Save to: `/sessions/charming-admiring-cray/mnt/outputs/Twitter_Content_Research_YYYY-MM-DD.xlsx`

Use the xlsx skill's `scripts/recalc.py` if any formulas are used (e.g., AVERAGE for Overall Score).

---

## Quality Standards

**A good output has:**
- Every single tweet has 100+ verified likes — no exceptions
- At least 2-3 qualifying tweets per pillar where possible (some niche pillars like WhatsApp-First India may have fewer)
- LinkedIn angles that are clearly differentiated from the source tweet — not just rephrasing
- Hook ideas that pass the "Only Aniket" test — they should reference deployment reality, not generic commentary
- A clear content gap identified for each pillar — what's Twitter NOT saying that a 50-deployment practitioner would know?
- Scores that actually discriminate — not everything is a 4/5

**A weak output has:**
- Tweets from news bots and aggregators instead of practitioners
- LinkedIn angles that are basically "repost this on LinkedIn"
- Generic hooks that any AI commentator could write
- Missing pillars with zero coverage
- No content gaps identified

---

## When to Use This Skill

Run this skill:
- Weekly, as part of the content planning workflow (pairs well with `linkedin-weekly-research`)
- When Aniket says "what's working on Twitter" or "find me viral content"
- Before a content planning session to bring cross-platform signal
- When a specific topic is trending and Aniket wants to see the Twitter conversation before posting on LinkedIn
