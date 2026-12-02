# engageOyes MVP — Design

Date: 2026-12-02 · Status: ready for approval
Research: [Blotato teardown](../../research/blotato-teardown.md)

## 1. Intent

engageOyes is a SaaS social media scheduler sold to everyone, modelled on Blotato but aimed at **creators and small businesses using a web app**, not automation/AI-agent builders.

Why someone picks it over Blotato, Buffer or Metricool — **free + simple**:
- A real free plan (no card), where Blotato has only a card-gated 7-day trial with a 5-post cap.
- One clean app with no "modes" — write, schedule, see results.
- An AI writer that learns the creator's voice and adapts one idea to each network.
- Paid plans priced below Blotato.

Success for the MVP: a creator signs up free, connects accounts, writes a post with AI, schedules it to several networks, and it publishes reliably. Enough of them upgrade to cover running costs.

## 2. Goals, non-goals, anti-goals

**Goals (MVP)**
1. Sign up / sign in (Google, GitHub, email magic link).
2. Connect social accounts via OAuth; multiple accounts per network.
3. Composer: write once, per-network tabs with overrides, character counts, media upload, live previews.
4. AI writer: draft from a topic, rewrite per network, "my voice" profile learned from samples the user pastes.
5. Repurpose from a source: paste text or a URL (article or YouTube) and get draft posts.
6. Schedule: post now, at a specific time (user's timezone), or into the next free slot of a weekly posting schedule.
7. Calendar (week/month) and Posts list (Scheduled / Published / Failed) with the reason for failures and a retry button.
8. Reliable publishing engine with retries, token refresh and status tracking.
9. Free and paid plans with limits enforced, and a billing portal.
10. Marketing landing page and pricing page.

**Non-goals (later, not MVP)**
- Public REST API, MCP server, n8n/Make nodes (the engine is designed so these can be added).
- Comment/DM inbox, keyword DM automations.
- AI image/video generation and visual templates (users upload their own media).
- Analytics beyond publish status (metrics ingestion comes in phase 2).
- Teams, client approval workflows, agency workspaces.
- Mobile apps.

**Anti-goals (a failure even if it "works")**
- A free user who costs money every month (no rented-API profiles on the free plan).
- Duplicate posts after a retry or a timeout.
- A composer that needs a tutorial; any "mode switch".
- Silently failed posts — every failure must be visible with a human-readable reason.

## 3. Constraints

- Stack is fixed by the existing starter: Next.js 16 (App Router), React 19, Tailwind 4 + shadcn/base-ui components, NextAuth v4 (JWT), Neon Postgres + Drizzle, Inngest for background jobs/cron.
- Network APIs require app approval:
  - Quick: LinkedIn (personal profile, "Share on LinkedIn"), X (paid API tier), Bluesky (open AT Protocol), Pinterest.
  - YouTube: works for up to 100 test users before Google verification (weeks).
  - Meta (Instagram, Facebook Pages, Threads): one app review, typically 2–6 weeks, needs a working app and screencast.
  - TikTok: unaudited apps can only post privately; needs audit.
- Instagram requires media on every post; TikTok/YouTube require video.
- Media must be reachable by public URL for several networks (Meta pulls from a URL).

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Own connector per network | Near-zero per-user cost (fits free plan); full control. Owns every app review; ~1–2 weeks per network plus upkeep. |
| B | Rent a unified posting API (Ayrshare, Late, etc.) | All networks day one, launch in weeks. Per-profile fees make free users cost money; vendor lock-in. |
| **C (chosen)** | Own connectors + rented API as a temporary bridge | Own connectors for LinkedIn, X, Bluesky, Pinterest, YouTube. Instagram/TikTok (and Facebook/Threads) go through a rented service, **paid plans only**, until own approvals land, then switch to own connector. Slight extra build (one bridge connector) and a second vendor for a few months. |
| — | Fork Postiz (open source) | Rejected: AGPL forces publishing your changes; different stack (NestJS). |

Chosen by the user: **C**. Network rollout chosen by the user: **staggered launch**.

## 5. Design

### 5.1 Product surface (one mode, left sidebar)

```
[Logo]
  Create        ← composer + AI writer (default landing after login)
  Calendar      ← week/month, drag to reschedule, weekly slots editor
  Posts         ← tabs: Scheduled · Published · Failed · Drafts
  Accounts      ← connect / reconnect / remove; status badges
  Settings      ← Profile · My voice · Billing
[Plan badge + usage meter]  e.g. "Free · 12/30 posts this month"
```

Composer layout:
```
┌ Accounts: [●LinkedIn][●X][○Bluesky]… ┐
│ Main text ……………………………… [✨ AI ▾]       │  AI ▾: Write from topic · Repurpose URL/text · Rewrite in my voice · Shorten
│ [+ media]                              │
│ Tabs: All | LinkedIn | X (thread)      │  per-network override + char counter + validation
├ Preview (per network) ─────────────────┤
└ [Post now] [Schedule ▾: time · next slot] [Save draft]
```

### 5.2 Architecture

```
Next.js app (UI + route handlers / server actions)
   │  writes Post + PostTarget rows, sends Inngest event
   ▼
Inngest
   - post/publish.requested  → per-target publish function (retries, idempotent)
   - cron every minute       → enqueue targets whose scheduled_at <= now
   - cron daily              → refresh expiring tokens, reset monthly usage
   ▼
Connector registry  ── LinkedInConnector, XConnector, BlueskyConnector,
                       PinterestConnector, YouTubeConnector,
                       BridgeConnector(instagram|tiktok|facebook|threads)
   ▼
Network APIs / bridge vendor
```

Connector interface (every network implements the same shape):
```ts
interface Connector {
  network: Network;
  capabilities: { text: boolean; images: number; video: boolean; maxChars: number; threads: boolean; requiresMedia: boolean };
  getAuthUrl(state): string;                       // own connectors
  handleCallback(code): Promise<AccountTokens>;
  refresh(account): Promise<AccountTokens>;
  validate(content): ValidationError[];             // used by composer AND before publishing
  publish(account, content, idempotencyKey): Promise<{ externalId: string; url?: string }>;
}
```
Switching a network from bridge to own = register the own connector for that network and ask affected users to reconnect once.

### 5.3 Data model (Drizzle, replaces placeholder tables)

- `users` — NextAuth user + `timezone`, `plan`, `stripe_customer_id`.
- NextAuth adapter tables (`accounts`, `sessions`, `verification_tokens`) — switch to the Drizzle adapter so magic link works.
- `social_accounts` — user_id, network, external_id, display_name, avatar_url, `access_token`/`refresh_token` (encrypted, AES-GCM with app key), expires_at, `via` (`own` | `bridge`), bridge_profile_id, status (`active` | `needs_reconnect`).
- `voice_profiles` — user_id, sample_posts[], derived style notes.
- `posts` — user_id, base_text, media[], status (`draft` | `scheduled` | `publishing` | `done` | `partial` | `failed`), scheduled_at (UTC), created_at.
- `post_targets` — post_id, social_account_id, override_text, status (`pending` | `publishing` | `published` | `failed`), attempts, external_id, public_url, error_message, idempotency_key, published_at.
- `media` — user_id, storage key, mime, size, width/height/duration, public_url.
- `schedule_slots` — user_id, social_account_id (nullable = all), weekday, time_local.
- `usage_monthly` — user_id, month, posts_published.
- `subscriptions` — mirror of billing provider state.

### 5.4 Publishing reliability

- Each `post_target` publishes independently; one network failing does not block others (post becomes `partial`).
- Idempotency: `idempotency_key` per target; before any retry, check whether `external_id` is already set; Inngest step memoization prevents re-running a completed publish step.
- Retries: 3 attempts with backoff on transient errors (5xx, rate limit). Auth errors → mark account `needs_reconnect`, fail target with "Reconnect your X account", email the user.
- Validation runs in the composer and again right before publishing.

### 5.5 AI

- Provider: Claude (Anthropic API) — builder's call on model; use a fast model for rewrites.
- Features: write from topic; repurpose (fetch article text server-side, YouTube via transcript); per-network rewrite respecting char limits; "my voice" = user pastes 5–20 past posts, we store them and use them as few-shot style examples.
- Unlimited on paid; free plan capped (see pricing) to bound cost.

### 5.6 Media

- Upload direct to object storage (S3-compatible, e.g. Cloudflare R2) via presigned URL; public read URL for network pull.
- Validate per network (size, aspect, duration) using connector capabilities.

### 5.7 Plans (proposed numbers — adjust before launch)

| | Free | Creator | Pro |
|---|---|---|---|
| Price | $0, no card | $15/mo | $39/mo |
| Social accounts | 3 (Bluesky, LinkedIn, Pinterest, YouTube) | 10 | 30 |
| X | — (X charges per API post) | ✓ | ✓ |
| Published posts / month | 30 | unlimited | unlimited |
| Instagram / TikTok / Facebook / Threads | — (until own approvals) | ✓ | ✓ |
| AI generations / month | 30 | unlimited (fair use) | unlimited (fair use) |
| Weekly slots, calendar | ✓ | ✓ | ✓ |

No branding is ever added to users' posts, on any plan.

Billing: Stripe Checkout + Customer Portal + webhooks → `subscriptions`. Annual = 2 months free.

### 5.8 Rollout

1. **Phase 1 (build):** auth, accounts, composer, AI, scheduling engine, Posts/Calendar, own connectors for Bluesky, LinkedIn, X, Pinterest, YouTube; Stripe.
2. **Day of first working demo:** submit Meta and TikTok app reviews.
3. **Launch:** free + paid; bridge connector for IG/TikTok/FB/Threads on paid plans.
4. **On approval:** own Meta/TikTok connectors, migrate users, drop bridge.
5. **Phase 2:** analytics, public API + MCP, inbox.

### 5.9 Limits, downgrades, launch scope (my calls)

- **Usage counting:** one post = 1 toward the monthly cap, however many networks it goes to. Checked when the user schedules or posts — the composer blocks with an upgrade prompt. Posts already queued are never failed for plan reasons.
- **Downgrade / failed payment:** 7-day grace on failed payment. On drop to Free, the user picks which 3 accounts stay active; others become `paused` (new account status). Scheduled posts to paused accounts move to a visible "Paused — upgrade or change accounts" state, not failed. Bridge profiles are deleted at the vendor after 30 days paused.
- **Launch day networks:** all five own connectors (Bluesky, LinkedIn, X, Pinterest, YouTube), built in that order, plus the bridge. Phase 1 is done when all five publish text and media reliably.
- **Repurposing sources in MVP:** pasted text and article URLs only. YouTube-URL repurposing moves to phase 2 (no official transcript API; needs a paid transcript service decision).

## 6. Decided by the user
- Sold to everyone; first audience = creators/small businesses via web app.
- Staggered network launch.
- Positioning: free + simple.
- Approach C: own connectors + temporary rented bridge, bridge on paid plans only.
- X is on paid plans only, because X charges per post.
- Hosting: Vercel. Consequence: large video uploads (YouTube, X) use chunked/resumable uploads streamed from R2 across Inngest steps, so no single function call runs long; max video size per plan is set by the builder (start at 500 MB Free, 2 GB paid).

## 7. My calls (please check)
- Stripe for billing; Claude for AI; Cloudflare R2 for media.
- Add email magic-link sign-in via NextAuth Drizzle adapter.
- Plan numbers in 5.7 are placeholders.
- MVP excludes analytics, inbox, visuals, API/MCP, teams.
- Tokens encrypted at rest with an app-level key.

## 8. Left to the builder
- Bridge vendor choice (compare Ayrshare vs Late on per-profile price and IG/TikTok feature coverage).
- Exact Claude model, prompts.
- UI details within the layouts above; using the existing shadcn components.
- Email provider for transactional mail (e.g. Resend).
