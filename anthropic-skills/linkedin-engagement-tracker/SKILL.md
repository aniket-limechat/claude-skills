---
name: linkedin-engagement-tracker
description: Fetch last week's LinkedIn post engagement metrics for Aniket Bajpai and update the LinkedIn workspace HTML. Use this skill EVERY TIME Aniket wants to check how his posts performed, see engagement stats, update his post tracker, or says things like "how did my posts do last week", "get my LinkedIn metrics", "update post performance", "pull my engagement data", "how many impressions did I get", "what's my best performing post", "run the engagement tracker", or any variation of wanting to see or record LinkedIn post performance. This skill navigates to LinkedIn analytics, extracts impressions, reactions, comments, and reposts for each post from the previous week, and updates the LinkedIn workspace HTML with the real numbers.
---

# LinkedIn Engagement Tracker — Aniket Bajpai

## What This Skill Does

Fetches real engagement metrics for last week's published LinkedIn posts and updates the HTML workspace with the actual numbers so the calendar reflects real performance data.

The workflow:
1. **Identify** last week's published posts from the workspace HTML (posts with status "published" or "scheduled" within the past 7 days)
2. **Navigate** to LinkedIn to fetch engagement data for each post
3. **Extract** impressions, reactions, comments, reposts, and engagement rate
4. **Update** the workspace HTML with the real metrics
5. **Flag** top-performing posts and surface what's working

---

## Step 1: Identify Last Week's Posts

Read the workspace HTML file at:
`/sessions/cool-festive-curie/mnt/Claude/LinkedIn Posting/linkedin-workspace.html`

Find all posts from the previous 7 days. These are the posts that have been published (or were scheduled for the past week).

Today's date: use the current date to determine "last week" = the 7 days ending yesterday.

Also check the posts MD file at:
`/sessions/cool-festive-curie/mnt/Claude/LinkedIn Posting/LinkedIn_Posts_Month1_AniketBajpai.md`

for any additional context on which posts went live.

---

## Step 2: Navigate to LinkedIn Analytics

Use the Chrome MCP tools to navigate to LinkedIn and pull analytics for each post.

### 2a. Go to LinkedIn Profile Activity

Navigate to: `https://www.linkedin.com/in/aniket-bajpai/recent-activity/all/`

If not logged in, check if LinkedIn is already open in another tab. Do not attempt to log in — ask Aniket to log in first.

### 2b. Find Each Post

For each post identified in Step 1:
- Locate the post on the activity feed by matching the hook/opening line
- Click into the post analytics ("X impressions" link below the post, or the analytics icon)

### 2c. Extract Metrics

For each post, collect:
- **Impressions** — total number of times the post was shown
- **Reactions** — total likes, celebrates, insightfuls, etc.
- **Comments** — total comment count
- **Reposts** — total number of reposts/shares
- **Engagement rate** — calculate as (Reactions + Comments + Reposts) / Impressions × 100

If LinkedIn shows "members reached" instead of impressions, use that as the impressions figure.

**Alternative method — Creator Analytics:**
If individual post analytics aren't accessible, navigate to:
`https://www.linkedin.com/analytics/creator/`

This shows an overview of recent post performance. Extract the data from this dashboard.

---

## Step 3: Build the Metrics Table

After collecting data from LinkedIn, create a structured summary:

```
## Last Week's Performance — [Date Range]

| Post | Date | Hook | Impressions | Reactions | Comments | Reposts | Eng. Rate |
|------|------|------|-------------|-----------|----------|---------|-----------|
| #N | [date] | "[first 8 words]" | [N] | [N] | [N] | [N] | [N]% |
```

Flag:
- 🔥 Top performer (highest engagement rate)
- ✅ Strong (above average engagement)
- 🟡 Moderate (near average)
- 🔴 Underperformed (significantly below average)

---

## Step 4: Update the HTML Workspace

Open the workspace HTML file and update each post's data object with the real metrics.

Find the post entries that look like:
```javascript
{ id:N, week:N, date:"...", format:"...", pillar:"...", reach:"high", status:"scheduled", ...}
```

Update each published post to:
```javascript
{ id:N, week:N, date:"...", format:"...", pillar:"...",
  reach:"[recalibrated based on actual performance]",
  status:"published",
  impressions: [N],
  reactions: [N],
  comments: [N],
  reposts: [N],
  engRate: [N.N],
  needsRevision:false }
```

Also update the `status` field from `"scheduled"` to `"published"` for posts that have gone live.

Recalibrate `reach` based on actual performance:
- impressions > 5,000 → `"viral"`
- impressions 2,000–5,000 → `"high"`
- impressions 800–2,000 → `"medium"`
- impressions < 800 → `"low"`

---

## Step 5: Add a Performance Summary Card to the HTML

Find the Analytics section in the HTML (search for `analytics` or `performance` in the HTML). If it exists, update it. If not, add a performance summary at the top of the posts section.

The summary should show:
- Total impressions last week
- Average engagement rate
- Best performing post (hook + metrics)
- What worked (format/pillar pattern of the top performer)
- What to apply next week

---

## Step 6: Surface the Insight

After updating the file, report back to Aniket with:

```
## Last Week's Results — [Date Range]

**[N] posts | [total impressions] total impressions | [avg]% avg engagement rate**

🔥 Top: Post #N — "[hook]"
   [Impressions] impressions · [reactions] reactions · [comments] comments

[Pattern observed: e.g., "Story format outperformed text by 2x on engagement rate"]

[One specific learning to apply to next week's posts]
```

---

## Important Notes

**If LinkedIn analytics are restricted or unavailable:**
- Try navigating directly to `https://www.linkedin.com/analytics/creator/`
- If the page doesn't load or shows no data, take a screenshot and report what you see
- Do NOT fabricate metrics — report what was accessible and what wasn't

**If a post can't be found:**
- Report it as "not found" — do not guess the metrics
- Ask Aniket if the post was published under a different account or if it's still pending

**If Aniket is not logged into LinkedIn:**
- Stop and tell Aniket: "LinkedIn isn't showing post analytics — you'll need to be logged in. Can you open LinkedIn in Chrome and log in, then ask me to re-run this?"

**Post identification:**
- Match posts by their hook (first 8–12 words of the post body)
- The posting schedule is Tue/Thu/Fri/Sat — any post from the past week on those days is a target
