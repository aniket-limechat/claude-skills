---
name: ops-enterprise-email-scan
description: >
  Enterprise sales email scanner for Aniket Bajpai (LimeChat). Use this skill EVERY TIME Aniket wants to
  see which active deals have pending email threads, check if prospects have emailed in, surface deal-related
  emails he's been tagged in, or asks things like "any emails from deals?", "check prospect emails",
  "what's pending on enterprise email?", "run the email scan", "any prospect replies?", or "which deals have
  recent email activity?". This skill pulls active deals from HubSpot, extracts contact emails, searches Gmail
  for threads with those contacts, cross-references to surface only genuine prospect threads, and summarises
  what needs action.
---

# Ops: Enterprise Email Scanner

Scans Gmail for email threads with active HubSpot deal contacts and surfaces what needs Aniket's attention.
Designed to replace the need for manual Gmail labels — uses HubSpot as the source of truth for who is a prospect.

---

## Config

Config file: `/Users/quantumcoder/Documents/Claude/Task Tracker/config.md`
HubSpot account: app-eu1.hubspot.com (account ID: 25337516)
Gmail account: aniket@limechat.ai

---

## Step 1: Pull active deals from HubSpot

Fetch deals that are not closed, sorted by last modified date descending.
Use `search_crm_objects` with objectType `DEAL`.
Filter: `dealstage NEQ closedlost` AND `dealstage NEQ closedwon`.
Properties to request: `dealname`, `dealstage`, `amount`, `closedate`, `hs_lastmodifieddate`.
Take the top 20-30 deals modified in the last 60 days.

---

## Step 2: Get associated contacts

For each batch of deal IDs, fetch associated contacts using `search_crm_objects` on CONTACT
with an `associatedWith` filter pointing at those deal IDs.

Properties: `firstname`, `lastname`, `email`, `company`.

Filter out any `@limechat.ai` addresses — internal team, not prospects.
Build a deduplicated list: `[{ email, name, deal, deal_id, amount }]`.

---

## Step 3: Search Gmail per contact / domain

Gmail MCP does not reliably handle complex OR queries in one call.
Search strategy — run separately, then merge results:

1. Per contact: `from:email@domain.com newer_than:14d`
2. Per domain: `from:companydomain.com newer_than:14d`
3. Tagged threads: `to:aniket@limechat.ai cc:companydomain.com newer_than:14d`

For each result, verify the From/To/CC field contains a known prospect email.
Ignore threads where the only match is a limechat.ai sender with prospect CC.

---

## Step 4: Classify each thread

- **Needs reply**: Last message is from prospect side, Aniket has not replied
- **Active**: Exchange in last 7 days, both sides engaged
- **Stale**: Last prospect message > 14 days ago, no LimeChat reply
- **FYI**: Aniket CC'd but no action needed from him

---

## Step 5: Output format

```
📧 Enterprise Email Scan — [DATE]

[Deal Name | $amount]
  ⚠️  NEEDS REPLY: Contact Name (email)
      Subject: "..."
      X days ago — prospect replied, no response

[Deal Name | $amount]
  ✅ Active: Contact Name — thread updated today

[Deal Name | $amount]
  🔴 Stale: Contact Name — emailed 18 days ago, no reply

---
📊 Summary: X needs reply · X active · X stale · X FYI
```

If nothing found: "No direct emails from active deal contacts in the last 14 days."
Never report threads not actually found in Gmail. No hallucination.

---

## Step 6 (optional): Create Notion tasks for action items

For NEEDS REPLY or Stale threads, offer to create tasks:
- Task title: "Reply to [Name] re: [Subject]"
- Initiative relation: https://www.notion.so/333d792cd6c7815bb7f7f2102171262e
- Status: Open
- Action Type: Reply
- Source: Gmail
- Source Link: https://mail.google.com/mail/u/0/#inbox/[threadId]
- Context: Subject + snippet

Notion Tasks DB: collection://a6e370ae-a5ed-4c3d-9bed-f1f7710ab505
Enterprise Sales initiative: https://www.notion.so/333d792cd6c7815bb7f7f2102171262e

---

## Gmail MCP notes

- Search per contact/domain separately, not one big OR query
- `from:email` filter works well for individual addresses
- Use `newer_than:14d` as standard window
- Check if last message is from prospect to determine if reply is needed
