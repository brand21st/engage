# Blotato teardown (studied 2026-12-02)

Sources: blotato.com, blotato.com/pricing, help.blotato.com (docs index, navigation, post lifecycle, scheduling, sources).

## Positioning
- Headline: "Social media API for AI agents". Hosted publishing API + MCP server for Claude, ChatGPT, n8n, Make.
- Growth engine: founder's personal audience (3M+ followers), case studies, YouTube reviews.
- Claims 10,000+ customers, ~667k posts/month published by agents.

## Networks (12)
X, LinkedIn (profile + company page), Facebook (Pages only), Instagram, TikTok, YouTube, Threads, Bluesky, Pinterest (boards), Slack, Discord, Google Business Profile.

## Web app structure
Two modes in one account:
- **Content Studio** – "Post editor" AI agent (pick a brand, add context/sources, "Write posts about..."), drafts, Videos (template-based visual creation), Tools (Inspiration, Prompts, Viral AI Coach).
- **Developer Platform** – Overview, Logs (request/response per call), API settings.
Shared screens: Calendar (week view + recurring weekly posting slots), Posts (All/Scheduled/Published/Failed), Analytics (totals, top posts, platform health), Videos, Inbox (IG/FB comments + DMs), DM automations, Accounts, Settings (My Brand, API, Profile, Billing).

## Core engine concepts
- Post lifecycle: submission -> in-progress -> scheduled -> published (publicUrl) | failed (errorMessage). Separate IDs for submission, schedule, published post.
- Scheduling: explicit UTC `scheduledTime` OR `useNextFreeSlot` against weekly slots per platform/account. Schedules can be listed, edited, cancelled.
- Sources: text, Perplexity query, URL (article, YouTube, X, TikTok, audio, PDF) -> async extraction job -> text to repurpose.
- Visuals: ~30 templates (carousels, quote/tweet cards, infographics, slideshows, AI avatar video, AI voice video). Async jobs, credit-metered.
- Media: public URL or presigned upload; per-platform media rules.
- Engagement: comments, DMs, keyword-triggered DM automations — Instagram and Facebook only.
- Analytics on 8 platforms (not LinkedIn, Slack, Discord).

## Pricing
| Plan | Price | Accounts | Queue | AI credits | Notes |
|---|---|---|---|---|---|
| Solo | $29/mo | 5 (+$5 each) | 200 | 1,250 | DM automations on 2 accounts, 3k contacts |
| Team | $97/mo | 50 (+$3) | 1,000 | 7,500 | client invite links, viral post database |
| Agency | $197/mo | 100 (+$2) | 10,000 | 15,000 | dedicated support |
- No free plan. 7-day trial needs a card; trial allows 5 published posts and no API.
- Unlimited AI writing; credits only for images/video.

## Observed gaps / openings
- No free tier; card-gated trial with a 5-post cap.
- Two-mode UI and a recent redesign that left old tutorials pointing at moved controls — complexity for non-technical creators.
- USD-only pricing; per-account and per-contact add-ons stack up.
- Engagement (inbox, automations) only on Meta; no LinkedIn analytics.
- Brand is tied to the founder and to "AI agents" — non-technical creators are a secondary audience.
- Couldn't read low-star reviews (Trustpilot blocked automated access).
