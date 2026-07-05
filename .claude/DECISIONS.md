# Architecture Decisions Log
## Updated whenever a significant technical decision is made

---

## How to Use This File
When Claude Code (Tech Lead) makes or recommends a significant architecture decision,
log it here with the reasoning. This prevents revisiting the same decisions repeatedly
and creates a record for the YC application and open source contributors.

Format:
```
## Decision: [Title]
Date: [when]
Status: Decided
Context: [why this decision was needed]
Decision: [what was decided]
Reasoning: [why this option over alternatives]
Consequences: [what this means for the codebase]
```

---

## Decision: Self-Hosted Auth with Better Auth
Date: June 2026
Status: Decided
Context: Needed authentication for MamaCircle users.
Decision: Use Better Auth (betterauth.dev) instead of Clerk or NextAuth.
Reasoning: No vendor lock-in, no monthly costs above a user threshold, sessions stored in our own Postgres database, full code ownership, more technically impressive for portfolio/YC, HTTP-only cookies for security.
Consequences: We own all auth code. No external auth dashboard. Must handle our own email verification flow. Better Auth generates User, Session, Account, Verification tables.

---

## Decision: Socket.io for Real-Time Chat
Date: June 2026
Status: Decided
Context: Needed real-time messaging for direct messages.
Decision: Self-managed Socket.io server (standalone Node.js + Express) instead of Stream Chat SDK.
Reasoning: Stream Chat costs $499/month at scale. Socket.io is free, demonstrates real backend engineering skill, gives full control over data, messages persist in our own Postgres.
Consequences: Separate Docker container deployed on DigitalOcean App Platform. JWT authentication on socket handshake. Adds operational responsibility but demonstrates engineering depth.

---

## Decision: LiveKit for Video Calls
Date: June 2026
Status: Decided
Context: Needed group video calls for Circle Sessions.
Decision: LiveKit (open-source, Apache 2.0) instead of Stream Video or building custom WebRTC.
Reasoning: Stream Video costs $499/month. LiveKit is free to self-host, Apache 2.0 licensed, has excellent React SDK (@livekit/components-react), active community, and production-proven.
Consequences: Self-hosted on DigitalOcean Droplet ($12/mo). LiveKit Cloud free tier for development. Adds infra responsibility but saves significant cost.

---

## Decision: BlockNote for Rich Text Editor
Date: June 2026
Status: Decided
Context: Needed rich text editing for post creation.
Decision: BlockNote (@blocknote/react) instead of Tiptap.
Reasoning: Tiptap Pro extensions are paywalled. BlockNote is 100% free, MPL-2.0, Notion-style blocks out of the box. Content stored as JSON blocks (not HTML) which reduces XSS risk and makes content portable.
Consequences: Post.content stored as Json (BlockNote blocks). Separate contentText String field for full-text search. Must use BlockNote's read-only renderer for displaying posts.

---

## Decision: DigitalOcean over AWS or GCP
Date: June 2026
Status: Decided
Context: Needed cloud infrastructure for backend services and file storage.
Decision: DigitalOcean (App Platform + Spaces + Droplets) instead of AWS or GCP.
Reasoning: Simpler for solo developer. Predictable flat pricing (no surprise bills). Excellent documentation. DigitalOcean Spaces is S3-compatible (same AWS SDK). Sufficient for early scale.
Consequences: Terraform uses DigitalOcean provider. File uploads use @aws-sdk/client-s3 with Spaces endpoint. GCP/AWS not needed until significant scale.

---

## Decision: Vercel for Frontend Hosting
Date: June 2026
Status: Decided
Context: Needed hosting for the Next.js application.
Decision: Vercel free hobby tier.
Reasoning: Best-in-class Next.js support. Zero config deployment. Preview deploys on every PR. Edge functions. Free for hobby projects.
Consequences: Frontend auto-deploys on merge to main. Preview URLs on every PR. Must stay within free tier limits initially.

---

## Decision: Supabase + Prisma for Database
Date: June 2026
Status: Decided
Context: Needed a managed PostgreSQL database.
Decision: Supabase Postgres with Prisma ORM.
Reasoning: Supabase free tier (500MB) is sufficient for early users. Prisma gives type-safe queries, migrations, and excellent TypeScript DX. Not using Supabase's built-in auth (using Better Auth instead).
Consequences: Database URL points to Supabase. Prisma handles all migrations. Supabase Studio available for visual inspection.

---

## Decision: Rejected — Migrating CRUD Backend to Standalone Node.js/Express
Date: July 2026
Status: Decided (Rejected)
Context: Considered moving all Server Actions and Route Handlers to a standalone Express backend (possibly hosted on the same DigitalOcean Droplet as Socket.io), out of concern that Next.js API routes/Server Actions would become hard to maintain as the app grows.
Decision: Keep all CRUD (Server Actions + the 4 documented Route Handlers) inside Next.js. Express remains scoped to Socket.io only, as already decided.
Reasoning: Socket.io needed Express because long-lived WebSocket connections don't fit serverless — that pressure does not exist for CRUD. Migrating would break colocation of forms and their actions, complicate Better Auth's same-origin HTTP-only cookie model (would require cross-origin cookie forwarding or reissuing JWTs), add a second deploy target/CI pipeline/env var set for a solo developer to maintain, and cost weeks of pure rework with zero user-facing value while 0/176 sprint tasks are complete. If Server Actions feel disorganized as the app grows, the fix is folder structure (/src/server/actions/* by domain, already specified in PRD.md), not a framework swap.
Consequences: No new backend service beyond Socket.io and LiveKit. Continue organizing Server Actions by domain under /src/server/actions/. Do not revisit this without a concrete, specific technical failure (not general unease) driving it.

---

## Decision: notificationPrefs JSON Shape
Date: July 2026
Status: Decided
Context: `User.notificationPrefs` is typed `Json?` with no documented shape, but S9-09 builds a settings UI to toggle notification types on/off, and notifications are triggered from S9-06 (comment, like, RSVP, circle reminder).
Decision: Define and Zod-validate a fixed shape before S9-09 is built:
```typescript
const notificationPrefsSchema = z.object({
  comments: z.boolean().default(true),
  likes: z.boolean().default(true),
  circleRsvp: z.boolean().default(true),
  circleReminder: z.boolean().default(true),
  messages: z.boolean().default(true),
  newFollowerOrMember: z.boolean().default(true),
});
```
Reasoning: An untyped Json field with a UI that "toggles each type" will otherwise get built against an ad-hoc shape decided in the moment, risking mismatched keys between the settings form and createNotification()'s gating logic.
Consequences: `updateNotificationPreferences` Server Action validates against this schema. `createNotification()` in /src/lib/notifications.ts must check the relevant boolean before inserting/emailing. Add this schema to /src/lib/validators/.

---

## Decision: Circle RSVP Capacity Enforcement
Date: July 2026
Status: Decided
Context: `Circle.maxMembers` and `rsvpCircle()` both exist, but nothing enforces the cap — the `@@unique([circleId, userId])` constraint on CircleMember only prevents duplicate RSVPs from the same user, not over-capacity RSVPs from many different users under concurrent requests.
Decision: `rsvpCircle()` must perform the count-check and insert inside a single Prisma `$transaction`, re-counting `CircleMember` rows for that `circleId` inside the transaction immediately before insert, and returning an error ("This circle is full") if `count >= maxMembers`.
Reasoning: A plain "count then insert" without a transaction is a race condition — two users RSVPing at the same moment can both pass the count check before either insert completes, overfilling the circle.
Consequences: rsvpCircle() in /src/server/actions/ wraps its logic in db.$transaction(). No schema change needed.

---

## Decision: Rate Limit on Resend-Verification-Email
Date: July 2026
Status: Decided
Context: S2-17 builds a "resend verification email" link, but S10-05's rate limiters only cover posts (10/day), comments (50/day), and messages (100/day) — resend-verification has no limiter, and is a classic abuse/spam vector (repeatedly triggering Resend sends to the same or arbitrary email).
Decision: Add a dedicated rate limiter: 3 resends per hour per user/email, using the same Upstash Ratelimit pattern as other actions.
Reasoning: Unthrottled email-sending endpoints are a common way to get an app's email-sending reputation flagged or to harass a third party by spamming their inbox.
Consequences: Add to /src/lib/rate-limit.ts alongside postRateLimit etc. Apply in the resend-verification handler/action before calling Resend.

---

## Decision: DO Spaces Orphaned File Cleanup
Date: July 2026
Status: Decided
Context: The upload flow (client → signed URL → DO Spaces → store URL in DB) is documented, but nothing handles deletion when: a post is edited to remove/replace an image, a post is soft-deleted, or a user re-uploads a new avatar. Files accumulate in the mamacircle-uploads bucket indefinitely.
Decision: Defer active cleanup (no synchronous delete calls in updatePost/deletePost/updateProfile for now) but track it explicitly as backlog rather than leaving it undocumented — add a periodic cleanup job in Sprint 10 (alongside Redis caching work) that lists objects in Spaces older than N days with no matching `imageUrls`/`image` reference in Postgres, and deletes them.
Reasoning: Solving this synchronously in every mutation adds complexity (S3 delete calls need error handling, and a post edit shouldn't fail because a delete failed) for a cost problem (storage) that is cheap at current scale. A periodic reconciliation job is simpler and safer than best-effort inline deletes.
Consequences: Add task to Sprint 10 backlog: "S10-XX: Build storage reconciliation script — list DO Spaces objects, diff against DB image URLs, delete orphans older than 7 days." Not a blocker for Sprints 1-9.

---

*Add new decisions below this line as they are made during development.*