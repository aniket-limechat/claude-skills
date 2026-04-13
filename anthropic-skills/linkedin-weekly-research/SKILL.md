---
name: linkedin-weekly-research
description: Generate a weekly LinkedIn content brief for Aniket Bajpai. Use this skill whenever Aniket wants to plan what to post on LinkedIn this week, asks for content ideas, says "run the weekly research", "what should I post about", "give me topics for this week", "build my content calendar", or any variation of wanting fresh LinkedIn post ideas grounded in what's trending. This skill researches trending topics in enterprise AI, voice AI, and WhatsApp automation in India, scans what key influencers are talking about, and produces a structured weekly brief with 4-6 ready-to-write post ideas — each with a hook, content pillar, recommended format, and core angle. Output is always saved as a dated markdown file.
---

# LinkedIn Weekly Research Skill

## Who This Is For

**Aniket Bajpai** — Co-Founder, LimeChat. Enterprise conversational AI (chat + voice agents, WhatsApp automation) for Indian enterprises. Clients include Mahindra, Taj Hotels, Policybazaar, HUL, Mamaearth.

**His 7 Content Pillars:**
1. **Enterprise AI Systems** — How AI actually works (and breaks) in production
2. **WhatsApp-First India** — India's CX revolution happening on WhatsApp
3. **Builder's Playbook** — Lessons from 50+ real enterprise AI deployments
4. **Voice AI Frontier** — Why voice agents + WhatsApp calling will redefine Indian enterprise CX
5. **Team & Culture** — Behind the scenes of building LimeChat
6. **AI Reality Check** — Cutting through AI hype with practitioner truth
7. **AI in My Life** — How Aniket uses AI in his daily work, within LimeChat's sales/marketing/success teams, and what he's learning in real time

**Target audience for his posts:** CXOs, CDOs, VP CX/Tech at Indian enterprises + enterprise SaaS founders + AI practitioners in India.

**Posting schedule:** Tuesday 8:30 AM, Thursday 8:30 AM, Saturday 10:00 AM, Sunday 9:00 AM IST.

**Post format:** Text-only posts with optional personal photo. No carousels. No infographics.

---

## Aniket's Experience Bank (Use These as Post Angles)

These are real insights from Aniket's experience. Always check if a trending topic connects to one of these. Posts grounded in his actual experience outperform generic commentary.

**On enterprise AI failure:**
- The two most common failure modes: poor project scoping up front, and poor knowledge bases / internal APIs at the client side. Not the model. Not the vendor.
- Enterprises need a structured workshop before any AI project goes live — getting input from all teams, mapping APIs, defining scope. Skip this and you're building on sand.

**On voice AI and the spam problem:**
- AI agents will make mass voice spam trivially cheap. People will stop trusting unknown voice calls. Spam filters will block them by default. Trust in cold voice calling will collapse.
- WhatsApp calling is the answer: verified brand identity visible to receiver, images/catalogues/payment links mid-call, Meta building serious infrastructure around it. This is the future of AI-powered sales and CX.

**On making AI agents actually go live:**
- The bottleneck isn't the model. It's getting the client's APIs, knowledge bases, and internal buy-in ready. Need a self-serve product to manage the integration journey, KB updates, and feedback iteration.
- Built a full client integration in 2 hours instead of 2 weeks — the right tooling and process makes this possible.

**On the AI agent market:**
- Horizontal vs vertical players — why horizontal AI agents will commoditise and vertical players who go deep in a niche will survive and win.
- How LimeChat has differentiated: domain-specific fine-tuning, enterprise integrations, audit + reliability systems, agentic studio for fast iteration.

**On test benches and reliability:**
- Test benches are non-negotiable in enterprise AI. The only way to give brands confidence running scaled AI outputs. Not optional — it's table stakes.
- Enterprises running mission-critical AI at scale need detailed audit logs, visibility, and insights. LimeChat built this system. This is what separates production AI from demos.

**On building with third-party tools:**
- Most enterprise work happens in Salesforce, SAP, ERPs, ticketing systems. Building internal AI when the system of record lives in 3rd party tools is a specific engineering challenge. Need robust connector strategy.

**On evaluating AI vendors:**
- With so many chat/voice AI companies, enterprises have no framework for evaluation. Speed of integration, customisation depth, reliability at scale, audit capability, vertical depth — these are the real criteria.

**On AI inside LimeChat:**
- Separate stories from using AI in sales pipeline, marketing (content/research), onboarding, and customer success. Real internal experiments with real outcomes.
- Launching Agentic Studio — building quickly, adapting to feedback, control and transparency, show-and-tell demos. What it takes to give enterprise confidence.

---

## The Weekly Research Process

Run these steps every time. The goal is a brief that takes Aniket from zero to 4-6 post ideas in under 5 minutes of reading.

### Step 1: Run parallel research (do all searches simultaneously)

Launch searches across these 4 tracks simultaneously:

**Track A — Enterprise AI & LLM trends this week**
Search for: what happened in enterprise AI, agentic AI, LLM deployments, AI agents in the past 7 days. Look for: product launches, research findings, controversies, adoption data, failures, vendor announcements.

**Track B — Voice AI & Conversational AI news**
Search for: voice AI agents, conversational AI, chatbot deployments, WhatsApp Business API updates, India CX tech news. Look for: new use cases, deployment results, product launches, market data.

**Track C — India tech & enterprise pulse**
Search for: Indian enterprise digital transformation, AI adoption in India, WhatsApp for business India, enterprise SaaS India. Look for: funding news, enterprise announcements, policy changes, market reports.

**Track D — Influencer activity**
Read `references/influencers.md` for the full list. Prioritise Tier 1 (Shekhar Kirani, Girish Mathrubootham, Ayesha Khanna, Sridhar Vembu). Look for: what topics they're covering, what angles they're taking, what reactions they're getting. The goal is to find gaps — things they're missing or angles Aniket can take that are more grounded in deployment reality.

Good search queries:
- `enterprise AI agents news this week`
- `voice AI enterprise deployment 2026`
- `WhatsApp business AI India 2026`
- `WhatsApp calling enterprise AI 2026`
- `[influencer name] LinkedIn post AI`
- `conversational AI india enterprise march 2026`

### Step 2: Synthesize findings into a topic map

Before writing the brief, organise what you found:
- Which topics have genuine momentum (multiple sources, active conversation)?
- Which topics align with Aniket's 7 pillars?
- Which connect to his experience bank above?
- Which influencer angles can Aniket counter, extend, or go deeper on?
- What is nobody saying that someone with 50+ real enterprise deployments would know?

That last question is the most important. Aniket's edge is deployment reality — things that look good in demos but fail in production, patterns from real enterprise clients, insights consultants and analysts don't have because they haven't done the work.

### Step 3: Generate the weekly brief

Save the output as a markdown file:
`/sessions/stoic-eager-galileo/mnt/Documents/LinkedIn_WeeklyBrief_YYYY-MM-DD.md`

Use today's date. The file should be clean, scannable, and ready to use in 5 minutes.

---

## Output Format

Use exactly this structure:

```markdown
# LinkedIn Weekly Content Brief — [Week of DATE]
_Generated: [today's date and time]_

---

## 🔥 What's Trending This Week
_Top 3-5 topics with real momentum in enterprise AI / voice AI / WhatsApp / India tech_

**1. [Topic name]**
What's happening: [2-3 sentences on the news/trend]
Why it matters for Aniket's audience: [1-2 sentences]
Source signal: [where this came from]

**2. [Topic name]**
...

---

## 👥 Influencer Pulse
_What the key voices are talking about — and the gaps Aniket can own_

**[Influencer Name]**
Posting about: [topic/theme]
Their angle: [what they're saying]
Aniket's counter/extension: [what angle he could take that's more grounded or different]

[Repeat for 3-5 influencers with notable activity this week]

---

## 📝 This Week's Post Ideas

_4-6 post ideas, ready to write. Ordered by estimated reach potential._

---

### Post Idea 1 — [Short title]
**Pillar:** [Which of the 7 pillars]
**Format:** Text post (with optional personal photo)
**Best slot:** [Tuesday / Thursday / Saturday / Sunday]
**Reach potential:** 🔥 Viral / ⬆️ High / ➡️ Medium

**Hook iterations:**
> V1: [The obvious version]
> V2: [Sharper — leads with the counterintuitive conclusion]
> V3: [Sharpest — 12 words max, declarative verdict. Use this one.]

**Core angle:**
[2-3 sentences on what the post is actually saying. What's the practitioner truth? What will make people comment? How does this connect to Aniket's deployment experience?]

**Key ideas to develop (in prose, not bullets):**
[3-4 ideas to cover in the post body, written as sentence fragments that can be expanded into paragraphs with embedded bold headers]

**IMPORTANT clincher:**
> [The one quotable line that summarises the whole post]

**CTA question:**
> [Low-friction genuine question that invites practitioner responses]

**Why this will perform:**
[1-2 sentences on why this topic/hook combination should get traction this week]

---

[Repeat for all 4-6 post ideas]

---

## 📅 Suggested Schedule

| Day | Post Idea | Pillar |
|-----|-----------|--------|
| Tuesday [date] | [Post Idea #] | [Pillar] |
| Thursday [date] | [Post Idea #] | [Pillar] |
| Saturday [date] | [Post Idea #] | [Pillar] |
| Sunday [date] | [Post Idea #] | [Pillar] |

---

## 💡 Running Notes
_Topics that didn't make the cut but are worth watching, follow-up angles, trending hashtags, etc._
```

---

## Quality Standards

**A good brief has:**
- At least one Viral-potential idea grounded in Aniket's deployment experience (not generic commentary)
- At least one post that responds to or extends something an influencer said
- V1/V2/V3 hook iterations for every post idea
- IMPORTANT clincher for every post idea
- CTA questions that only a practitioner could answer meaningfully
- Ideas from Aniket's experience bank above, connected to a current trend

**A weak brief has:**
- Generic AI observations anyone could make from reading TechCrunch
- Hooks that start with "I believe..." or "In my experience..."
- Post ideas that are really just company announcements
- CTA questions so broad anyone could answer them ("What are your thoughts?")
- Carousel suggestions — text-only posts only

**The single most important thing:** Every post idea should contain something only Aniket — someone who has deployed AI agents at Mahindra, Taj Hotels, and Policybazaar, who has seen the scoping failures and the knowledge base problems and the enterprise integration challenges — would know. If a LinkedIn ghostwriter with no deployment experience could write the same post, the idea isn't good enough.

---

## Reference Files

- `references/influencers.md` — Full influencer watch list with tiers, style notes, and search patterns. Read this before Step 1.
