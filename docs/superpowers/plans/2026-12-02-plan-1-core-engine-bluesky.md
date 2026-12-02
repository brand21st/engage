# Plan 1 — Core engine + Bluesky, end to end

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A signed-in user can connect a Bluesky account, write a post with images, publish it now or schedule it (exact time or next free weekly slot), and see it move to Published or Failed (with reason and retry).

**Architecture:** Next.js App Router UI under `app/(app)/` calls server actions in `lib/posts/*`. Posts and per-account `post_targets` live in Neon via Drizzle. Inngest runs a per-minute dispatcher plus a per-target publish function that calls a network `Connector` from a registry. Only the Bluesky connector is built here; later plans add connectors behind the same interface.

**Tech Stack:** Next.js 16, React 19, Tailwind 4 + existing `components/ui/*`, NextAuth v4 + `@auth/drizzle-adapter`, Drizzle + Neon, Inngest v3, Vitest, `@atproto/api`, `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (Cloudflare R2), `@date-fns/tz`, Resend (magic-link email).

**Spec:** `docs/superpowers/specs/2026-12-02-engageoyes-mvp-design.md`

## Global Constraints

- One post counts as 1 toward the monthly cap regardless of how many networks it targets.
- Plan limit checks happen when scheduling/posting (server action); queued posts are never failed for plan reasons.
- Free plan: 3 social accounts, 30 posts/month, 30 AI generations/month; X and bridge networks are paid only.
- Each `post_target` publishes independently; post status rolls up to `done` | `partial` | `failed`.
- Retries: 3 attempts with backoff for transient errors; auth errors mark the account `needs_reconnect`.
- Social tokens/passwords are encrypted at rest with AES-256-GCM using `TOKEN_ENCRYPTION_KEY` (32-byte base64).
- All stored times are UTC; display and slot definitions use `users.timezone` (IANA, default `UTC`).
- No branding is ever added to users' posts.
- No "modes": one sidebar — Create, Calendar, Posts, Accounts, Settings.
- Every failure is visible in Posts › Failed with a human-readable `error_message`.

## Review Focus

1. Duplicate publish after a retry or Inngest replay — target with `external_id` already set must not be posted again (test in Task 7).
2. Scheduling across DST / user timezone — "Mon 09:00 Europe/London" must resolve to the correct UTC both sides of a DST change (test in Task 5).
3. Post that exceeds Bluesky's 300-grapheme limit or has >4 images — blocked in the composer and again before publish with a clear message (test in Task 4).
4. User hits the 30-post free cap — scheduling is refused with an upgrade message, already-scheduled posts still publish (test in Task 6).
5. No free slot found for `next slot` (no slots defined) — clear validation error, nothing queued (test in Task 5).

---

## File Structure

```
lib/crypto.ts                    encrypt/decrypt tokens
lib/plans.ts                     plan limits config + helpers
lib/time/slots.ts                next-free-slot + local→UTC
lib/connectors/types.ts          Connector interface, Network, PostContent, errors
lib/connectors/registry.ts       network → connector
lib/connectors/validate.ts       shared capability validation
lib/connectors/bluesky.ts        Bluesky connector
lib/posts/create.ts              createPost server logic
lib/posts/publish.ts             publishTarget core (pure-ish, injectable)
lib/posts/rollup.ts              target statuses → post status
lib/media/r2.ts                  presign + public URL
lib/inngest/functions.ts         dispatcher cron + publish function (replace examples)
lib/auth.ts                      authOptions (moved out of route)
db/schema.ts                     full schema (replace placeholders)
app/(app)/layout.tsx             sidebar shell
app/(app)/create/page.tsx        composer
app/(app)/posts/page.tsx         posts tabs
app/(app)/calendar/page.tsx      week view + slots editor
app/(app)/accounts/page.tsx      connect/list accounts
app/(app)/settings/page.tsx      profile + timezone
app/api/media/presign/route.ts   media upload URL
tests/**                         vitest tests mirroring lib/
```

---

### Task 1: Test tooling + token encryption

**Files:**
- Modify: `package.json` (add `vitest`, script `"test": "vitest run"`)
- Create: `vitest.config.ts` (resolve alias `@` → project root, environment `node`)
- Create: `lib/crypto.ts`
- Test: `tests/lib/crypto.test.ts`
- Modify: `.env.example` (add `TOKEN_ENCRYPTION_KEY=` with comment "openssl rand -base64 32")

**Interfaces:**
- Produces: `encrypt(plain: string): string` (format `iv.tag.ciphertext`, base64 parts), `decrypt(blob: string): string`

- [ ] **Step 1: Write the failing tests**

```ts
test("round-trips", () => { expect(decrypt(encrypt("secret-token"))).toBe("secret-token"); });
test("random IV: same input, different output", () => { expect(encrypt("a")).not.toBe(encrypt("a")); });
test("tampered ciphertext throws", () => {
  const [iv, tag, ct] = encrypt("a").split(".");
  expect(() => decrypt([iv, tag, Buffer.from("zz").toString("base64")].join("."))).toThrow();
});
```
Set `process.env.TOKEN_ENCRYPTION_KEY` to a fixed 32-byte base64 value in the test file.

- [ ] **Step 2: Run `npm test` — expect FAIL (module not found)**
- [ ] **Step 3: Implement with `node:crypto` `aes-256-gcm`, 12-byte IV; throw if key is missing or not 32 bytes**
- [ ] **Step 4: Run `npm test` — expect PASS**
- [ ] **Step 5: Commit** `feat: add vitest and token encryption`

---

### Task 2: Database schema

**Files:**
- Modify: `db/schema.ts` (replace placeholder `users`/`posts`)
- Create: `drizzle/` migration via `npm run db:generate`
- Test: `tests/db/schema.test.ts`

**Interfaces:**
- Produces (Drizzle tables and inferred types `X`/`NewX`):
  - `users` { id text pk (uuid default), name, email unique, emailVerified timestamp, image, timezone text default 'UTC', plan text enum `free|creator|pro` default 'free', stripeCustomerId text null, createdAt }
  - NextAuth adapter tables `accounts`, `sessions`, `verificationTokens` exactly as `@auth/drizzle-adapter` Postgres docs define (named so they don't clash: `authAccounts` table name `auth_accounts`)
  - `socialAccounts` { id uuid pk, userId fk, network text enum `bluesky|linkedin|x|pinterest|youtube|instagram|tiktok|facebook|threads`, externalId, displayName, avatarUrl null, accessToken text (encrypted), refreshToken text null (encrypted), expiresAt null, via text `own|bridge` default 'own', bridgeProfileId null, status text `active|needs_reconnect|paused` default 'active', createdAt; unique(userId, network, externalId) }
  - `media` { id uuid, userId, key, mime, size int, width int null, height int null, durationSec int null, publicUrl, createdAt }
  - `posts` { id uuid, userId, baseText text, mediaIds uuid[] default {}, status `draft|scheduled|publishing|done|partial|failed`, scheduledAt timestamptz null, createdAt }
  - `postTargets` { id uuid, postId fk cascade, socialAccountId fk, overrideText null, status `pending|publishing|published|failed|paused`, attempts int default 0, externalId null, publicUrl null, errorMessage null, idempotencyKey text unique, publishedAt null }
  - `scheduleSlots` { id uuid, userId, socialAccountId null, weekday int 0–6 (0=Sun), timeLocal text 'HH:mm' }
  - `voiceProfiles` { id uuid, userId unique, samples text[] , notes text null } (used in Plan 2)
  - `subscriptions` { id uuid, userId unique, stripeSubscriptionId, status, priceId, currentPeriodEnd } (used in Plan 4)
  - Index: `postTargets(status)`, `posts(scheduledAt)`.

- [ ] **Step 1: Write test asserting column presence** — e.g. `expect(getTableColumns(postTargets)).toHaveProperty("idempotencyKey")`, and `socialAccounts.status` enum values equal `["active","needs_reconnect","paused"]`.
- [ ] **Step 2: Run — FAIL**
- [ ] **Step 3: Write schema; remove `serial` usage; export types**
- [ ] **Step 4: `npm test` PASS; `npm run db:generate` produces a migration; `npx tsc --noEmit` clean**
- [ ] **Step 5: Commit** `feat: core database schema`

Note: `db/index.ts` uses `neon-http` which has no transactions; where Task 6 needs atomic multi-insert, switch `db/index.ts` to `drizzle-orm/neon-serverless` with `Pool`.

---

### Task 3: Auth — Drizzle adapter, magic link, protected app routes

**Files:**
- Create: `lib/auth.ts` (move `authOptions` here; route re-exports handler)
- Modify: `app/api/auth/[...nextauth]/route.ts`
- Modify: `proxy.ts` matcher → `["/create/:path*","/calendar/:path*","/posts/:path*","/accounts/:path*","/settings/:path*"]`
- Modify: `app/(auth)/sign-in/page.tsx` (Google, GitHub, email field → `signIn("email")`)
- Create: `lib/session.ts` — `requireUser(): Promise<{ id: string; timezone: string; plan: Plan }>` (redirects to `/sign-in`)
- Modify: `.env.example` (`RESEND_API_KEY`, `EMAIL_FROM`)
- Test: `tests/lib/session.test.ts`

**Interfaces:**
- Produces: `authOptions`, `requireUser()`; JWT callback puts `user.id` on `session.user.id`.

- [ ] **Step 1: Test** — mock `getServerSession` → null ⇒ `requireUser` calls `redirect("/sign-in")`; with session ⇒ returns user row from db (mock db).
- [ ] **Step 2: Run — FAIL**
- [ ] **Step 3: Implement** — `DrizzleAdapter(db, { usersTable: users, accountsTable: authAccounts, ... })`, `EmailProvider` with custom `sendVerificationRequest` via Resend; keep `session.strategy: "jwt"`; remove the hard-coded fallback secret (throw at startup if `NEXTAUTH_SECRET` missing in production).
- [ ] **Step 4: Tests pass; manual: `npm run dev`, sign in with Google and with email link, land on `/create`**
- [ ] **Step 5: Commit** `feat: auth with drizzle adapter and magic link`

---

### Task 4: Connector interface, registry, validation

**Files:**
- Create: `lib/connectors/types.ts`, `lib/connectors/registry.ts`, `lib/connectors/validate.ts`
- Test: `tests/lib/connectors/validate.test.ts`

**Interfaces:**
- Produces:
```ts
type Network = "bluesky"|"linkedin"|"x"|"pinterest"|"youtube"|"instagram"|"tiktok"|"facebook"|"threads";
interface Capabilities { maxChars: number; maxImages: number; video: boolean; requiresMedia: boolean; countGraphemes: boolean }
interface MediaRef { url: string; mime: string; size: number; width?: number; height?: number; durationSec?: number }
interface PostContent { text: string; media: MediaRef[] }
interface AccountCredentials { externalId: string; accessToken: string; refreshToken?: string; expiresAt?: Date }
interface PublishResult { externalId: string; url?: string }
interface ValidationError { code: "too_long"|"too_many_images"|"video_unsupported"|"media_required"|"empty"; message: string }
class ConnectorAuthError extends Error {}     // → needs_reconnect
class ConnectorTransientError extends Error {} // → retry
interface Connector {
  network: Network; capabilities: Capabilities;
  publish(creds: AccountCredentials, content: PostContent, idempotencyKey: string): Promise<PublishResult>;
  refresh?(creds: AccountCredentials): Promise<AccountCredentials>;
}
function validateContent(caps: Capabilities, content: PostContent): ValidationError[];
function getConnector(network: Network): Connector;   // throws for unregistered
function registerConnector(c: Connector): void;
```

- [ ] **Step 1: Tests** (caps `{maxChars:300,maxImages:4,video:false,requiresMedia:false,countGraphemes:true}`):
  - 300 emoji "👍" ⇒ `[]`; 301 ⇒ one error `too_long` with message `"Bluesky allows 300 characters; this post has 301."` (message format: `"{Label} allows {max} characters; this post has {n}."`, label from a `NETWORK_LABEL` map in types.ts)
  - 5 images ⇒ `too_many_images`; a `video/mp4` ⇒ `video_unsupported`; empty text and no media ⇒ `empty`
  - `requiresMedia:true` with no media ⇒ `media_required`
- [ ] **Step 2: Run — FAIL**
- [ ] **Step 3: Implement** — grapheme count via `Intl.Segmenter`
- [ ] **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: connector interface and validation`

---

### Task 5: Time — local slots to UTC, next free slot

**Files:**
- Create: `lib/time/slots.ts`
- Test: `tests/lib/time/slots.test.ts`
- Modify: `package.json` (add `@date-fns/tz`)

**Interfaces:**
- Produces:
  - `localToUtc(dateLocal: string /* yyyy-MM-dd'T'HH:mm */, tz: string): Date`
  - `nextFreeSlot(args: { slots: { weekday: number; timeLocal: string }[]; tz: string; now: Date; taken: Date[]; horizonDays?: number /*default 28*/ }): Date | null` — earliest slot instant strictly after `now` not equal (to the minute) to any `taken`.

- [ ] **Step 1: Tests**
  - `localToUtc("2027-03-29T09:00","Europe/London")` ⇒ `2027-03-29T08:00:00Z`; `"2027-03-26T09:00"` ⇒ `09:00Z` (DST boundary)
  - slots `[{weekday:1,timeLocal:"09:00"}]`, tz `"America/New_York"`, now `2027-01-04T13:59Z` (Mon 08:59 local) ⇒ `2027-01-04T14:00Z`
  - same but `taken` contains that instant ⇒ next Monday `2027-01-11T14:00Z`
  - empty slots ⇒ `null`
- [ ] **Step 2: FAIL**  **Step 3: Implement with `TZDate`**  **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: timezone-aware slot scheduling`

---

### Task 6: Plans + createPost

**Files:**
- Create: `lib/plans.ts`, `lib/posts/create.ts`
- Test: `tests/lib/posts/create.test.ts`

**Interfaces:**
- Consumes: `validateContent`, `getConnector`, `nextFreeSlot`, `localToUtc`, schema tables.
- Produces:
```ts
type Plan = "free"|"creator"|"pro";
const PLAN_LIMITS: Record<Plan, { accounts: number; postsPerMonth: number | null; aiPerMonth: number | null; paidNetworks: boolean }>;
// free {3,30,30,false}  creator {10,null,null,true}  pro {30,null,null,true}
const PAID_ONLY_NETWORKS: Network[] = ["x","instagram","tiktok","facebook","threads"];
type When = { kind: "now" } | { kind: "at"; local: string } | { kind: "nextSlot" } | { kind: "draft" };
interface CreatePostInput { userId: string; text: string; mediaIds: string[]; targets: { socialAccountId: string; overrideText?: string }[]; when: When }
type CreatePostResult = { ok: true; postId: string; scheduledAt: Date | null } | { ok: false; errors: { target?: string; message: string }[] };
function createPost(input: CreatePostInput, deps?: { now?: () => Date; db?: DB; sendEvent?: (e) => Promise<void> }): Promise<CreatePostResult>;
```
Behaviour: validate each target with its connector; reject paused/needs_reconnect accounts; for `free`, reject when non-draft posts created this UTC month ≥ 30 with message `"You've used 30 of 30 free posts this month. Upgrade to keep posting."`; reject paid-only networks on free; insert post + targets (idempotencyKey = `${postId}:${socialAccountId}`) in one transaction; `when.now` ⇒ send Inngest `post/publish.requested` per target; `at`/`nextSlot` ⇒ status `scheduled`; `nextSlot` with null ⇒ `{ok:false, message:"No free posting slot in the next 4 weeks. Add slots in Calendar."}`; drafts don't count and skip validation of media requirement.

- [ ] **Step 1: Tests** (in-memory fake db or pg-mem-free approach: inject `db` mock): the cap message on the 31st; draft allowed past the cap; free + X target refused; 301-char Bluesky text refused with Task 4 message; `nextSlot` with no slots ⇒ the slot message; `now` sends one event per target.
- [ ] **Step 2: FAIL**  **Step 3: Implement**  **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: post creation with plan limits`

---

### Task 7: Publishing engine (Inngest)

**Files:**
- Create: `lib/posts/publish.ts`, `lib/posts/rollup.ts`
- Modify: `lib/inngest/functions.ts` (delete examples), `lib/inngest/client.ts` (id `engageoyes`), `app/api/inngest/route.ts`
- Test: `tests/lib/posts/publish.test.ts`, `tests/lib/posts/rollup.test.ts`

**Interfaces:**
- Produces:
  - `rollupStatus(targets: { status: TargetStatus }[]): PostStatus` — all published ⇒ `done`; all failed ⇒ `failed`; mix of published+failed ⇒ `partial`; any pending/publishing ⇒ `publishing`; paused counts as not-finished.
  - `publishTarget(targetId: string, deps): Promise<"published"|"failed"|"skipped"|"retry">` — loads target+account; if `externalId` set ⇒ `"skipped"`; decrypts creds; refreshes if `expiresAt` within 5 min; validates; calls `connector.publish`; on success stores externalId/url/publishedAt; `ConnectorAuthError` ⇒ account `needs_reconnect`, target failed with `"Reconnect your {Label} account in Accounts."`; `ConnectorTransientError` ⇒ increments attempts, returns `"retry"` (throws for Inngest) until attempts reach 3 then failed with the error's message; finally recomputes post status via `rollupStatus`.
  - Inngest `publishRequested` on `post/publish.requested` `{ targetId }`, `retries: 3`, concurrency key `event.data.socialAccountId` limit 1.
  - Inngest `dispatchDue` cron `* * * * *`: select scheduled posts with `scheduledAt <= now`, set `publishing`, send one event per pending target.

- [ ] **Step 1: Tests** — rollup table cases; publishTarget: already-published target is `"skipped"` and connector not called (Review Focus 1); auth error marks account; third transient failure marks failed with message; success sets post `done`.
- [ ] **Step 2: FAIL**  **Step 3: Implement**  **Step 4: PASS; `npx inngest-cli dev` lists both functions**
- [ ] **Step 5: Commit** `feat: publishing engine with retries and idempotency`

---

### Task 8: Bluesky connector + connect flow

**Files:**
- Create: `lib/connectors/bluesky.ts`, `app/(app)/accounts/actions.ts`
- Modify: `lib/connectors/registry.ts` (register bluesky)
- Test: `tests/lib/connectors/bluesky.test.ts`
- Modify: `package.json` (`@atproto/api`)

**Interfaces:**
- Produces: `blueskyConnector: Connector` with caps `{maxChars:300,maxImages:4,video:false,requiresMedia:false,countGraphemes:true}`; `connectBluesky(handle: string, appPassword: string): Promise<{ ok: true } | { ok: false; message: string }>` server action — logs in via `AtpAgent`, stores `externalId = did`, `displayName = handle`, `accessToken = encrypt(appPassword)`; enforces plan account limit with `"Free plan includes 3 accounts. Upgrade to add more."`.
- Credentials are an app password (not the main password); the Accounts UI links to bsky.app settings › App passwords.
- Publish: login, upload each image blob (fetch from `MediaRef.url`), `RichText.detectFacets` for links/mentions, `agent.post`; return `{ externalId: uri, url: https://bsky.app/profile/{did}/post/{rkey} }`. 401 ⇒ `ConnectorAuthError`; 5xx/429/network ⇒ `ConnectorTransientError`.

- [ ] **Step 1: Tests** with `AtpAgent` mocked: url built from uri `at://did:plc:abc/app.bsky.feed.post/3kx` ⇒ `https://bsky.app/profile/did:plc:abc/post/3kx`; 401 maps to auth error; 503 maps to transient.
- [ ] **Step 2: FAIL**  **Step 3: Implement**  **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: bluesky connector`

---

### Task 9: Media upload to R2

**Files:**
- Create: `lib/media/r2.ts`, `app/api/media/presign/route.ts`, `app/api/media/complete/route.ts`
- Modify: `.env.example` (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE_URL`)
- Test: `tests/lib/media/r2.test.ts`

**Interfaces:**
- Produces: `POST /api/media/presign` `{ mime, size }` ⇒ `{ uploadUrl, key }` (key `u/{userId}/{uuid}.{ext}`; reject size > 500 MB free / 2 GB paid, and mimes outside `image/jpeg|png|webp|gif`, `video/mp4|quicktime`); `POST /api/media/complete` `{ key, width?, height?, durationSec? }` ⇒ `{ mediaId, publicUrl }` inserts `media` row. `publicUrlFor(key: string): string`.

- [ ] **Step 1: Tests** — key format; oversize free rejected with `"Files over 500 MB need a paid plan."`; unsupported mime rejected.
- [ ] **Step 2: FAIL**  **Step 3: Implement**  **Step 4: PASS**
- [ ] **Step 5: Commit** `feat: media uploads to R2`

---

### Task 10: App shell, Accounts, Settings

**Files:**
- Create: `app/(app)/layout.tsx`, `components/app-sidebar.tsx`, `app/(app)/accounts/page.tsx`, `app/(app)/settings/page.tsx`, `app/(app)/settings/actions.ts`
- Modify: `app/layout.tsx` (title "engageOyes"), `app/page.tsx` (redirect signed-in users to `/create`; keep a minimal placeholder landing — full landing is Plan 4)

**Interfaces:**
- Consumes: `requireUser`, `connectBluesky`, `PLAN_LIMITS`.
- Produces: `updateTimezone(tz: string)` server action (validates against `Intl.supportedValuesOf("timeZone")`).

Sidebar items in order: Create, Calendar, Posts, Accounts, Settings; footer shows plan badge and `"{used}/{limit} posts this month"` for free. Accounts lists connected accounts with status badge (`Active` / `Reconnect` / `Paused`), a disconnect button, and a "Connect Bluesky" dialog (handle + app password). Other networks show as "Coming soon"; X/Instagram/TikTok/Facebook/Threads show a "Paid" tag.

- [ ] **Step 1: Run `npm run dev`; sign in; verify sidebar, connect a real Bluesky account with an app password, see it listed Active; set timezone**
- [ ] **Step 2: `npx tsc --noEmit` and `npm run lint` clean**
- [ ] **Step 3: Commit** `feat: app shell, accounts and settings`

---

### Task 11: Composer (Create)

**Files:**
- Create: `app/(app)/create/page.tsx`, `components/composer/composer.tsx`, `components/composer/account-picker.tsx`, `components/composer/network-tabs.tsx`, `components/composer/preview.tsx`, `components/composer/schedule-menu.tsx`, `app/(app)/create/actions.ts`

**Interfaces:**
- Consumes: `createPost`, `validateContent`, `getConnector(...).capabilities`, media routes.
- Produces: `submitPost(input: Omit<CreatePostInput,"userId">): Promise<CreatePostResult>` server action.

Layout per spec 5.1: account chips; main textarea; media dropzone (uploads via presign then complete); tabs `All | {each selected network}` with override text and live `"{n}/{max}"` counter turning red over the limit; preview per network; buttons `Post now`, `Schedule ▾` (date-time picker in user's timezone, or "Next free slot"), `Save draft`. Client-side validation uses `validateContent`; server errors shown inline under the offending tab. An `✨ AI` button is present but disabled with tooltip "Coming soon" (Plan 2).

- [ ] **Step 1: Manual run** — post now to Bluesky with text + 2 images; post appears on bsky.app; schedule for +2 min and confirm it publishes via dispatcher; 301 characters disables Post with the Task 4 message.
- [ ] **Step 2: tsc + lint clean**
- [ ] **Step 3: Commit** `feat: composer`

---

### Task 12: Posts list and Calendar

**Files:**
- Create: `app/(app)/posts/page.tsx`, `app/(app)/posts/actions.ts`, `app/(app)/calendar/page.tsx`, `components/calendar/week-view.tsx`, `components/calendar/slots-editor.tsx`, `app/(app)/calendar/actions.ts`
- Test: `tests/app/posts-actions.test.ts`

**Interfaces:**
- Produces: `retryTarget(targetId: string)` (only for `failed` targets owned by user; resets attempts, status `pending`, sends event), `cancelScheduled(postId: string)` (scheduled → draft), `reschedule(postId: string, local: string)`, `saveSlots(slots: { weekday: number; timeLocal: string; socialAccountId?: string }[])`.

Posts tabs: Scheduled · Published · Failed · Drafts. Each row shows text excerpt, network icons with per-target status, time in user timezone, public links when published, `error_message` and a Retry button when failed. Calendar: week view of scheduled/published posts in user timezone, prev/next week, drag a post to another day/time ⇒ `reschedule`; below it the weekly slots editor.

- [ ] **Step 1: Test** — `retryTarget` refuses another user's target and non-failed targets; resets attempts to 0 and emits one event.
- [ ] **Step 2: FAIL → implement → PASS**
- [ ] **Step 3: Manual** — force a failure (revoke the Bluesky app password), see "Reconnect your Bluesky account in Accounts." in Failed and account badge `Reconnect`; reconnect, Retry ⇒ Published.
- [ ] **Step 4: Commit** `feat: posts list and calendar`

---

### Task 13: End-to-end verification

- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build` all pass.
- [ ] With `npm run dev` + `npm run inngest:dev`: fresh sign-up → connect Bluesky → post now, schedule exact, schedule next slot → all three Published; 31st free post refused with the cap message while previously scheduled posts still publish.
- [ ] Commit any fixes.

---

## Following plans (written after Plan 1 ships)

- **Plan 2 — AI writer:** Claude integration, write-from-topic, per-network rewrite, "My voice" profile, repurpose from text/article URL, free AI cap.
- **Plan 3 — Own connectors:** LinkedIn, X (paid only), Pinterest, YouTube (chunked uploads across Inngest steps), token refresh cron.
- **Plan 4 — Billing, bridge, launch:** Stripe checkout/portal/webhooks, downgrade pausing + 7-day grace, bridge connector for Instagram/TikTok/Facebook/Threads, landing + pricing pages, Meta/TikTok review prep.
