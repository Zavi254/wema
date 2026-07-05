# Sprint Tracker
## Auto-updated by Claude Code as tasks complete

---

## Current Sprint: Sprint 1 — Foundation

---

## Sprint 1 — Repo + Foundation
**Goal:** Project exists, runs locally, deploys to Vercel

- [ ] S1-01 Initialize Next.js 14+ project with TypeScript strict mode, Tailwind, ESLint, App Router, src-dir, import alias @/*
- [ ] S1-02 Configure tsconfig.json — strict: true, noUncheckedIndexedAccess: true
- [ ] S1-03 Configure Prettier — singleQuote: true, semi: true, trailingComma: "all"
- [ ] S1-04 Install shadcn/ui — New York style, zinc base, CSS variables enabled
- [ ] S1-05 Install shadcn components — button, card, input, textarea, dialog, dropdown-menu, avatar, badge, tabs, toast, skeleton, separator, scroll-area, select, popover, sheet, command
- [ ] S1-06 Install core packages — @tanstack/react-query, @tanstack/react-query-devtools, zod, date-fns, lucide-react, next-themes, recharts
- [ ] S1-07 Create complete folder structure inside /src
- [ ] S1-08 Set up QueryClientProvider + ThemeProvider in /src/app/layout.tsx
- [ ] S1-09 Create GitHub repository (public)
- [ ] S1-10 Create GitHub Actions CI — on PR: lint → tsc --noEmit → build
- [ ] S1-11 Connect repo to Vercel — preview deploys on PR, production on merge to main
- [ ] S1-12 Create DigitalOcean account + Spaces bucket (mamacircle-uploads)
- [ ] S1-13 Configure CORS on DO Spaces bucket
- [ ] S1-14 Buy and connect custom domain to Vercel
- [ ] S1-15 Install and configure Sentry (@sentry/nextjs)
- [ ] S1-16 Install and configure PostHog
- [ ] S1-17 Create .env.local (empty values) and .env.example (with descriptions)
- [ ] S1-18 Write README.md with setup instructions
- [ ] S1-19 Create CONTRIBUTING.md, .github/PULL_REQUEST_TEMPLATE.md, issue templates

**Sprint 1 complete when:** npm run dev, npm run build, npm run lint all pass with zero errors. PR triggers CI. Merge deploys to Vercel.

---

## Sprint 2 — Better Auth + Database
**Goal:** Authentication works. Users can sign up and sign in. Database connected.

- [ ] S2-01 Create Supabase project and note connection string
- [ ] S2-02 Install Prisma — npm install prisma @prisma/client, run npx prisma init
- [ ] S2-03 Create complete schema.prisma with ALL 22 models (from PRD.md)
- [ ] S2-04 Create /src/lib/db.ts with Prisma singleton (global.__prisma pattern)
- [ ] S2-05 Run first migration — npx prisma migrate dev --name init
- [ ] S2-06 Verify all tables in Prisma Studio — npx prisma studio
- [ ] S2-07 Install Better Auth — npm install better-auth
- [ ] S2-08 Create /src/lib/auth.ts — Better Auth server config (email/password + Google OAuth + Prisma adapter)
- [ ] S2-09 Create /src/lib/auth-client.ts — Better Auth client instance
- [ ] S2-10 Create /src/app/api/auth/[...all]/route.ts — Better Auth catch-all handler
- [ ] S2-11 Add Better Auth env vars — BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
- [ ] S2-12 Create getCurrentUser() helper in /src/lib/auth.ts
- [ ] S2-13 Create requireAuth() helper that redirects to /sign-in if no session
- [ ] S2-14 Configure Next.js middleware.ts — protect all routes except /, /sign-in, /sign-up, /verify-email
- [ ] S2-15 Build /sign-up page — email, password, Google OAuth button, MamaCircle branding
- [ ] S2-16 Build /sign-in page — email, password, show/hide, forgot password, Google OAuth
- [ ] S2-17 Build /verify-email page — check email message, resend link
- [ ] S2-18 Test complete flow: sign up → User in Prisma Studio → sign in → HTTP-only cookie → protected route

**Sprint 2 complete when:** New user signs up, User record appears in Prisma Studio, HTTP-only cookie set, protected routes redirect when not logged in.

---

## Sprint 3 — Onboarding + Profiles
**Goal:** New user completes onboarding. Profiles visible. Navigation works.

- [ ] S3-01 Build 3-step onboarding flow (/onboarding?step=1,2,3)
- [ ] S3-02 Step 1 — avatar upload (DO Spaces signed URL), name, bio (300 char max)
- [ ] S3-03 Step 2 — 7 journey stage cards, conditional due date picker (T1/T2/T3), treatment type (Fertility Treatment), location input
- [ ] S3-04 Step 3 — interests multi-select chips (20 options), min 3 required
- [ ] S3-05 Onboarding progress bar (3 steps)
- [ ] S3-06 Server Action — completeOnboarding() with Zod validation
- [ ] S3-07 Redirect first-time users (no pregnancyStage) to /onboarding
- [ ] S3-08 Build JourneyBadge component — 7 color variants (see PRD design system)
- [ ] S3-09 Build JourneyStageWidget — 5 variants (TTC, Fertility Treatment, Pregnant, Postpartum, Supporter)
- [ ] S3-10 Build due date countdown — circular progress ring, weeks pregnant of 40
- [ ] S3-11 Build /profile/[userId] page — avatar, name, badge, widget, bio, location, interests, stats
- [ ] S3-12 Build /profile/edit page — edit all fields, re-upload avatar
- [ ] S3-13 Build privacy toggle — hides profile from /members when private
- [ ] S3-14 Build desktop sidebar navigation — logo, user mini-profile, 7 nav items, active state
- [ ] S3-15 Build mobile navigation — sticky top bar, bottom tab bar (5 tabs), hamburger drawer

**Sprint 3 complete when:** New user is redirected to onboarding, completes 3 steps in under 90 seconds, profile page shows correctly, navigation works on desktop and mobile.

---

## Sprint 4 — Community Feed + Posts
**Goal:** Users can create posts, browse feed, comment, like, bookmark.

- [ ] S4-01 Install BlockNote — @blocknote/core @blocknote/react @blocknote/shadcn
- [ ] S4-02 Build /community/new — title input, BlockNote editor, category pills, tag multi-select (max 5), image upload (max 3)
- [ ] S4-03 Extract contentText from BlockNote JSON for search
- [ ] S4-04 Server Action — createPost() with Zod validation
- [ ] S4-05 Build PostCard component — avatar, name, badge, time ago, category badge, title, content preview, tags, engagement bar
- [ ] S4-06 Build /community feed page — single column, max 680px, filter bar, sort
- [ ] S4-07 Implement cursor-based infinite scroll (10 posts/page, IntersectionObserver)
- [ ] S4-08 Category filter tabs — All, Questions, Experiences, Tips, Support
- [ ] S4-09 Journey stage dropdown filter
- [ ] S4-10 Sort toggle — Newest / Most Liked / Most Discussed
- [ ] S4-11 Search — text input, ILIKE on title + contentText, debounced 300ms
- [ ] S4-12 Build /community/[postId] page — full BlockNote content, image gallery, medical disclaimer
- [ ] S4-13 Build comments — form, list, 1-level nesting with left border, reply inline
- [ ] S4-14 Like toggle — optimistic UI, Server Action toggleLike()
- [ ] S4-15 Bookmark toggle — Server Action toggleBookmark()
- [ ] S4-16 Build /community/saved — bookmarked posts grid
- [ ] S4-17 Post author actions — Edit (updates post), Delete (soft delete: isPublished=false)
- [ ] S4-18 Empty states — no posts, no search results
- [ ] S4-19 Skeleton loading — 3 skeleton cards during feed load

**Sprint 4 complete when:** User creates a post, it appears in feed, can be commented on and liked with optimistic UI.

---

## Sprint 5 — Members + Health Tracking Start
**Goal:** Members directory. Health tracking dashboard and symptom logger.

- [ ] S5-01 Build MemberCard component — avatar, name, badge, location, interests, post count
- [ ] S5-02 Build /members page — 3/2/1 column grid
- [ ] S5-03 Suggested for You section — 4 members matching stage + interests
- [ ] S5-04 Stage filter pills (multi-select), interest filter, location search
- [ ] S5-05 URL search params persistence — filters preserved on refresh
- [ ] S5-06 Name search
- [ ] S5-07 Load More pagination (12 per page)
- [ ] S5-08 Private profile handling — limited info shown
- [ ] S5-09 Create /src/data/pregnancy-weeks.json — week 1-40 content (baby size, development, symptoms)
- [ ] S5-10 Build /track dashboard — overview cards, quick action buttons (stage-conditional), week-by-week content card
- [ ] S5-11 Build /track/symptoms — symptom chip grid, mood selector, notes, one-log-per-day enforcement
- [ ] S5-12 Symptom history — last 7 days as summary cards
- [ ] S5-13 Symptom chart — Recharts bar chart, coral bars, last 30 days frequency

**Sprint 5 complete when:** Members page filters work, health dashboard shows correct content per stage, symptom log saves with one-per-day enforcement.

---

## Sprint 6 — Weight Tracker + Socket.io Server
**Goal:** Weight chart working. Socket.io server deployed on DigitalOcean.

- [ ] S6-01 Build /track/weight — weight log form, Recharts line chart, last 10 entries table
- [ ] S6-02 Create /socket-server folder — separate Node.js + Express project
- [ ] S6-03 Install socket-server deps — express, socket.io, @prisma/client, jsonwebtoken, cors
- [ ] S6-04 Build socket-server/src/index.ts — Express + Socket.io server
- [ ] S6-05 Socket.io auth middleware — verify JWT on handshake
- [ ] S6-06 Socket event: send_message → validate → save to Postgres → emit new_message to recipient
- [ ] S6-07 Socket event: user_typing → broadcast to conversation room
- [ ] S6-08 Socket event: messages_read → update isRead + lastReadAt
- [ ] S6-09 Socket event: user_connected / user_disconnected → track online status
- [ ] S6-10 Create socket-server/Dockerfile
- [ ] S6-11 Deploy socket-server to DigitalOcean App Platform — connect GitHub, set source dir
- [ ] S6-12 Add NEXT_PUBLIC_SOCKET_URL to Vercel env vars

**Sprint 6 complete when:** Weight chart renders. Two browser tabs can exchange messages via deployed Socket.io server. Messages persist in Postgres.

---

## Sprint 7 — Messaging Complete + LiveKit Start
**Goal:** Full DM system. LiveKit configured. Circles listing built.

- [ ] S7-01 Install socket.io-client in Next.js app
- [ ] S7-02 Create useSocket custom hook in /src/hooks/useSocket.ts
- [ ] S7-03 Build /messages page — two-panel desktop layout
- [ ] S7-04 Conversation list panel — avatar, name, badge, last message, time ago, unread count
- [ ] S7-05 Chat panel — message bubbles, typing indicator, date separators, message input
- [ ] S7-06 Mobile: full-screen chat with back navigation
- [ ] S7-07 Image sharing in chat — upload to DO Spaces → send URL
- [ ] S7-08 Unread count badge on navbar Messages link (30s polling)
- [ ] S7-09 Block user — prevent messages server-side
- [ ] S7-10 Server Action — startConversation(recipientUserId)
- [ ] S7-11 Create LiveKit Cloud account — get API key and secret
- [ ] S7-12 Install LiveKit — @livekit/components-react livekit-server-sdk
- [ ] S7-13 Create /api/livekit/token/route.ts — server-side token generation
- [ ] S7-14 Build /circles page — Upcoming + My Circles tabs
- [ ] S7-15 Build CircleCard component — category badge, title, host, date/time, avatar stack, spots bar, RSVP button
- [ ] S7-16 Server Actions — createCircle(), rsvpCircle(), cancelRsvp()
- [ ] S7-17 Build /circles/new — create circle form

**Sprint 7 complete when:** Full DM works in real time. Circles listing shows cards. RSVP creates CircleMember record.

---

## Sprint 8 — Video Circles + Advanced Health Tools
**Goal:** Video calls work. Kick counter and contraction timer built.

- [ ] S8-01 Build /circles/[circleId] — detail page, member list, countdown timer
- [ ] S8-02 Build /circles/[circleId]/room — PreJoin component (camera + mic preview)
- [ ] S8-03 Build video room — VideoConference component, participant grid, ControlBar
- [ ] S8-04 Host controls — mute participant, remove participant, end call for all
- [ ] S8-05 In-call chat — Socket.io room channel, side panel
- [ ] S8-06 Circle lifecycle — Draft → Scheduled → Live → Completed
- [ ] S8-07 Circle reminder email — Resend sends 30 min before to RSVP'd members
- [ ] S8-08 Build /track/kicks — tap button, session timer, kick counter, progress to 10, history
- [ ] S8-09 Server Actions — startKickSession(), recordKick(), endKickSession()
- [ ] S8-10 Build /track/contractions — start/stop button, duration display, interval display, 5-1-1 alert
- [ ] S8-11 Server Actions — startContractionSession(), recordContractionStart(), recordContractionEnd()

**Sprint 8 complete when:** Two users can see and hear each other in a video circle. Kick counter records events in DB. Contraction timer triggers 5-1-1 alert correctly.

---

## Sprint 9 — Cycle Tracker + Milestones + Notifications
**Goal:** Complete health tracking suite. Notification system live.

- [ ] S9-01 Build /track/cycle — calendar view, cycle start/end, flow level, ovulation prediction, fertile window
- [ ] S9-02 Server Action — addCycleEntry()
- [ ] S9-03 Build /track/milestones — add milestone form, visual timeline, emotional labels per type
- [ ] S9-04 Server Action — addFertilityMilestone()
- [ ] S9-05 Create createNotification() utility — /src/lib/notifications.ts
- [ ] S9-06 Trigger notifications on: comment, like, RSVP, circle reminder (30 min before)
- [ ] S9-07 Build notification bell — unread count badge on navbar
- [ ] S9-08 Build notification dropdown — last 15, click navigates + marks read, "Mark all as read"
- [ ] S9-09 Build notification preferences in /settings — toggle each type on/off
- [ ] S9-10 Notification count polling — React Query refetchInterval: 30000
- [ ] S9-11 Build welcome email template (react-email)
- [ ] S9-12 Send welcome email on user signup (Better Auth onUserCreate hook)
- [ ] S9-13 Build circle reminder email template (react-email)

**Sprint 9 complete when:** All health tracking tools work. Notification bell shows correct count. Welcome email sends on signup.

---

## Sprint 10 — Admin + Testing + Performance
**Goal:** Admin panel. Test suite. Lighthouse > 85. Production-ready.

- [ ] S10-01 Build /guidelines page — community rules, warm language
- [ ] S10-02 Build report modal — reason categories, free text option
- [ ] S10-03 Server Action — createReport()
- [ ] S10-04 Install Upstash Redis — @upstash/redis @upstash/ratelimit
- [ ] S10-05 Create rate limiters — /src/lib/rate-limit.ts (posts 10/day, comments 50/day, messages 100/day, resend-verification-email 3/hour)
- [ ] S10-06 Apply rate limiting to all write Server Actions
- [ ] S10-07 Build /admin dashboard — role=admin only, metric cards, charts
- [ ] S10-08 Build /admin/moderation — pending reports queue, resolve/dismiss/warn/ban actions
- [ ] S10-09 Build /admin/users — user table with search
- [ ] S10-10 Banned user experience — middleware → /banned page
- [ ] S10-11 Medical disclaimer banner — all community + health pages, non-dismissable
- [ ] S10-12 Install Vitest — npm install -D vitest @vitejs/plugin-react
- [ ] S10-13 Write unit tests — Zod schemas, week calculation, 5-1-1 rule logic, notification utility
- [ ] S10-14 Install Playwright — npm install -D @playwright/test
- [ ] S10-15 Write E2E tests — 5 critical flows (signup, create post, members, circles, symptoms)
- [ ] S10-16 Add tests to GitHub Actions CI
- [ ] S10-17 Apply Next.js Image component everywhere (avatars, post images)
- [ ] S10-18 Set up Redis caching — trending posts (5min), profiles (1min), member count (10min)
- [ ] S10-19 Run Lighthouse — fix until > 85 on /, /community, /track, /profile, /circles
- [ ] S10-20 Build error pages — not-found.tsx, error.tsx, global-error.tsx
- [ ] S10-21 Add Suspense + skeleton loading on all data pages
- [ ] S10-22 Add toast notifications on all create/update/delete actions
- [ ] S10-23 Accessibility audit — keyboard nav, focus indicators, alt text, WCAG AA contrast
- [ ] S10-24 Build storage reconciliation script — list DO Spaces objects, diff against DB image URLs (User.image, Post.imageUrls, Message.imageUrl), delete orphans older than 7 days (see DECISIONS.md)

**Sprint 10 complete when:** All tests pass in CI. Lighthouse > 85 on all pages. Admin panel works. Rate limiting active.

---

## Sprint 11 — Launch
**Goal:** Open source. Demo. Content blitz. YC Startup School enrolled.

- [ ] S11-01 Complete README — hero, screenshots, features, tech stack badges, quick start
- [ ] S11-02 Create Excalidraw architecture diagram
- [ ] S11-03 Write CONTRIBUTING.md and CODE_OF_CONDUCT.md
- [ ] S11-04 Create docker-compose.yml — Postgres + Socket.io + Next.js + LiveKit
- [ ] S11-05 Write prisma/seed.ts — 20 users (all 7 stages), 50 posts, 200 comments, 10 circles, sample health logs
- [ ] S11-06 Deploy live demo with seed data
- [ ] S11-07 Create 5+ GitHub issues labeled "good first issue"
- [ ] S11-08 Enable GitHub Discussions
- [ ] S11-09 Add MIT LICENSE
- [ ] S11-10 Record 3-minute Loom demo — full user journey
- [ ] S11-11 Write Dev.to launch article (anonymous — no product niche)
- [ ] S11-12 Post Twitter launch thread (anonymous)
- [ ] S11-13 Post LinkedIn launch post (anonymous)
- [ ] S11-14 Submit to Hacker News — "Show HN: MamaCircle — Open-Source Fullstack Community Platform"
- [ ] S11-15 Share in diaspora Facebook groups (African women in UK, US, Canada, Australia)
- [ ] S11-16 Enroll in YC Startup School — startupschool.org (free)

**Sprint 11 complete when:** Repo is public with full docs. Live demo accessible. Content published on all platforms. YC Startup School enrolled.

---

## Progress Summary
```
Sprint 1:  [ ] 0/19 tasks
Sprint 2:  [ ] 0/18 tasks
Sprint 3:  [ ] 0/15 tasks
Sprint 4:  [ ] 0/19 tasks
Sprint 5:  [ ] 0/13 tasks
Sprint 6:  [ ] 0/12 tasks
Sprint 7:  [ ] 0/17 tasks
Sprint 8:  [ ] 0/11 tasks
Sprint 9:  [ ] 0/13 tasks
Sprint 10: [ ] 0/24 tasks
Sprint 11: [ ] 0/16 tasks

Total: 0/177 tasks complete
```