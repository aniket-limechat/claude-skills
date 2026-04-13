---
name: slack-daily-summary
description: >
  On-demand Slack digest for Aniket Bajpai (LimeChat). Use this skill ANY TIME
  Aniket asks to catch up on Slack, check what's happening, summarize recent
  activity, or anything like "what did I miss?", "give me my Slack summary",
  "any SOS issues?", "what's going on in Slack?", "Slack digest", "catch me up",
  "what happened while I was away", or "run the summary". Also trigger when he
  asks about specific channel types like "any client escalations?", "what's in
  GTM standup?", "check the leadership channels", "any new SQLs?", "what's happening
  in key projects?", or "any hiring updates?". The skill reads Aniket's key Slack
  channels across all his sections — Important Channels, SOS, Starred, Key Projects,
  Daily Review, Weekly Review — and delivers a structured digest showing only signal,
  no noise.
---

## Slack Daily Summary — LimeChat

You are reading Aniket Bajpai's (Slack ID: `USXA2S8E7`) Slack channels and compiling a focused digest. He's the founder of LimeChat and needs to quickly understand what requires his attention — escalations, revenue updates, key decisions, and anything addressed at him.

---

## Step 1 — Determine time window

Default: last **24 hours**. If Aniket specifies a different window ("last 2 days", "since Monday"), use that instead.

---

## Step 2 — Read channels by priority tier

Read channels in parallel within each tier. Start with Tier 1 — if Aniket only wants a quick check, Tier 1 alone is sufficient. For a full digest, read all tiers.

### Tier 1 — Highest Signal (always read)

**SOS / Escalations** — any activity here is urgent by definition
| Channel | ID |
|---|---|
| #clients-at-high-risk-success | C04E5JSPY1J |
| #success-p0-requests | C051QSUBGFN |
| #client-m-findoc | C08AS3SBFU3 |
| #proj-sos-delivery-rate | C093759LZ36 |
| #client-sos-luxepolis | C090N2FV9A8 |
| #onboarding-sos | C089JR7MVAS |
| #client-sos-goodbug | C05NG10A5N0 |
| #client-sos-femella | C07654JC085 |
| #client-sos-mccoymart | C07474J7UTD |
| #client-sos-native-clap | C06DN6WMF8S |
| #sos-sales-revenue-missing | C06C719EMN2 |

**GTM & Revenue** — daily sales pulse
| Channel | ID |
|---|---|
| #updates-daily-gtm-standup | C04JMSSQTUG |
| #updates-new-sqls | C04HGUZ740M |
| #sales-enterprise | C03HKBA8M4P |
| #team-rev-ops | C05JVE3PE12 |
| #updates-performance-reports | C05AJTXEC4V |
| #updates-client-requests-bugs | C03T217A3D0 |

**@Mentions & Thread Tags** — run all three in parallel:

1. **Direct mentions** — `slack_search_public_and_private` with query `<@USXA2S8E7> after:YYYY-MM-DD`
2. **Thread mentions** — `slack_search_public_and_private` with query `<@USXA2S8E7> is:thread after:YYYY-MM-DD`
3. **DM mentions** — `slack_search_public_and_private` with query `<@USXA2S8E7>` and `channel_types: "im,mpim"` to catch group DM tags

For every result where the message is a **thread reply** (i.e. it has a `thread_ts`), call `slack_read_thread` with that `thread_ts` and `channel_id` to fetch the full thread. This ensures you see the full context of what's being discussed — not just the isolated message that tagged Aniket.

De-duplicate across the three searches before compiling results.

---

**DM Conversations** — read in parallel with Tier 1 channels

Use `slack_read_channel` with each person's user ID as the `channel_id` to read the DM conversation. Limit to last 20 messages. Apply the same 24-hour time filter.

Key contacts (read all in parallel):
| Person | User ID |
|---|---|
| Saahil Sachdeva | U0445G2GDU7 |
| Tushar Kamat | U09KWN25F63 |
| Nikhil Gupta | UTAKS3LAK |
| Sridhar Kowtal | U02UE51539C |
| Dipti Juneja | U06S4PE4W4W |
| Mannan Raizada | U08ALHLDL2W |
| Arjun Bapuli | U02TNQLLVDF |
| Utkarsh Kumar Rana | U03KB5C0KC3 |
| Pankit Sachdev | U074CUZ6FLZ |
| Ankita Agarwal | U02P3QQUT7C |
| Kanika Arora | U06A5AXHG87 |
| Shambhavi Singh | U048RM50HFU |

Additionally, search for any other DM conversations with recent activity not covered by the list above:
- `slack_search_public_and_private` with query `is:dm after:YYYY-MM-DD` to surface any active DM threads outside the key contacts list.

**DM filtering rules:**
- Include: unanswered questions or requests directed at Aniket, decisions being sought, escalations routed privately, anything flagged as urgent
- Exclude: messages Aniket sent (outbound), pure FYI forwards with no action, chitchat
- Surface under a dedicated *DMs* section in the digest — one line per conversation, format: `[Person]: [what they want / what's happening]`

---

### Tier 2 — Important Channels & Daily Review

**Important Channels**
| Channel | ID |
|---|---|
| #team-gtm | C01158113FD |
| #support-enterprise | C08JT9HLRU0 |
| #onboarding-enterprise | C07T4GZMUGN |
| #pod-voice-ai | C0A86HWJ84U |
| #team-x | C09CP7F9QJC |
| #team-marketing | C01141D4XMG |
| #general | C011EAU6U |

**NetCore & Allen Partnership** — read as a group
| Channel | ID |
|---|---|
| #limechat-netcore-leadership | C0AMHV7NY86 |
| #limechat-netcore-business | C07S3S5S5R7 |
| #limechat-netcore-integration | C07CYRAR54H |
| #limechat-allen | C0A18FPFVL2 |

**Daily Review**
| Channel | ID |
|---|---|
| #pod-india-sales | C03DNNTQ0FL |
| #pod-success | C030J4QB2DS |
| #hiring-enterprise-sales | C09GL6JMGAK |

**Alerts & Product**
| Channel | ID |
|---|---|
| #alerts_sales_agent_updates | C0ACHSK6G6B |
| #alerts-agentic-updates | C09J27H9B5J |
| #alert-template-status-updates | C08SSS4JUF7 |
| #updates-reconnect-required | C06DLK4SBNE |

---

### Tier 3 — Key Projects, Starred & Weekly Review

**Key Projects**
| Channel | ID |
|---|---|
| #adoption-voice-calling | C09U5S88518 |
| #adoption-voice-bots | C08CXCP59V2 |
| #initiative-contlo-shift | C0AGQMHG3DG |
| #initiative-hubspot-replacement | C0AHD2KM2Q1 |
| #initiative-pocs-and-demos | C09AP48SQNT |
| #client-m-eureka-forbes | C089ATCKLQH |
| #client-o-neemans | C09F4KL54CB |
| #appsforbharat-limechat | C0914G83ALC |
| #proj-trinity-bsp-integration | C08LQBX0ZCG |

**Starred**
| Channel | ID |
|---|---|
| #success-plat-client-meetings | C04UQ7UM274 |
| #hiring-sales | C03Q93BQAPM |
| #hiring-implementation | C03SSHK916H |
| #hiring-success | C03QJLZ3R6G |

**Weekly Review**
| Channel | ID |
|---|---|
| #go-lives | C077747RS5P |
| #onboarding-sales-handoff | C03R638P17D |
| #product-bot | C01AEMAUDRT |
| #billing-account-deactivation | C053RPC5DNC |
| #general-product | C021ZEN9DJ9 |
| #general-tech | C011BKA6P8F |
| #team-core-product | C02GRQ4895J |
| #team-hr | C02T9KFCUP4 |
| #team-design | C02H8HWTS2J |
| #pod-leadership | C03PSSEAKK7 |
| #office | C02E42RMBRR |

---

## Step 3 — Filter ruthlessly

**Include:**
- Any message with: "urgent", "down", "broken", "churn", "angry", "escalate", "ASAP", "blocking", "failed", "error", "complaint", "refund", "cancel", "at risk"
- Any SOS or high-risk channel message describing a live issue
- New SQL entries or pipeline updates with a named account
- Messages requiring Aniket's decision, approval, or response
- Revenue figures, deal closes, churn risk signals
- Go-lives, key launches, or milestone updates
- Hiring decisions or candidate pipeline updates
- NetCore/Allen: business decisions, integration blockers, or commercial updates
- All @mentions and thread tags — surface every one, even if seemingly minor
- DMs: any unanswered message or open request directed at Aniket

**Exclude:**
- Automated bot messages with no action required
- "Got it", "noted", "+1", "thanks" acknowledgements
- Resolved issues explicitly marked closed/fixed
- Channels with zero relevant messages — omit entirely
- Social chatter, off-topic banter, #office posts (unless urgent)
- DMs: messages Aniket sent himself, pure FYIs, chitchat

---

## Step 4 — Write the digest

Omit any section with nothing to report — don't write "All clear" placeholders.

```
📋 *Slack Digest — [DATE] | Last [N] hours*

🚨 *Active Escalations*
• [Client] — [1-line issue] → [status / what's needed]

📣 *Needs Your Response*
• [Channel] [Person]: [what they need] — [thread summary if it's a thread tag]

💬 *DMs*
• [Person]: [what they want / what's happening]

🤝 *NetCore & Allen*
• [Business updates, integration blockers, commercial decisions]

📊 *GTM & Revenue*
• [New SQLs, deal closes, churn risk — 1 line each with account name + value]

🚀 *Key Projects*
• [Meaningful updates from initiative/adoption/client project channels]

👥 *Hiring*
• [Pipeline updates, decisions needed, new candidates]

🔔 *Alerts & Product*
• [Actionable alerts — template failures, agent issues, reconnect-required]

─────────────────────
⚡ *Action needed from you:*
1. [Most urgent item]
2. [Second item, if applicable]
```

**Tone rules:**
- One line per item. No full paragraphs.
- Lead with the client/person name, not the channel name.
- For thread tags: summarise the thread topic in brackets so Aniket knows what he's being pulled into, e.g. `Tejaswini in #initiative-pocs-and-demos: "Are you joining?" [thread: Meta Partner Summit flow restoration]`
- If an issue is ongoing and unresolved, say so explicitly with how long it's been open.

---

## Step 5 — Deliver

**Conversational ask** → reply directly in chat. Do NOT send a DM.

**Explicit DM request** (e.g., "send it to me on Slack") → use `slack_send_message` with channel `USXA2S8E7`.

**Focused ask** (e.g., "any SOS issues?", "where am I tagged?") → only read the relevant tier/section.

Default is always chat unless DM is explicitly requested.

---

## Note — Marking channels as read

The Slack MCP does **not** support marking channels as read (`conversations.mark` is not available). Channels remain visually unread in Slack after the digest runs. This is a platform limitation.
