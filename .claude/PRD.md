# MamaCircle — Product Requirements Document

## What It Is
A fertility and pregnancy peer support community platform for African diaspora women globally. Women trying to conceive naturally, undergoing fertility treatments (IVF/IUI), pregnant, or postpartum connect with others at their exact stage through posts, direct messages, and live group video Circle Sessions. Includes health tracking tools.

## Value Proposition
The only platform combining fertility and pregnancy health tracking WITH a real peer support community — connecting women at their exact stage through posts, DMs, and live video circles. Africa-first, globally ambitious.

## Target Market
African diaspora women (Kenyan, Nigerian, Ghanaian, and other African women) living in UK, US, Canada, Australia who are on a fertility or pregnancy journey. They earn in USD/GBP, already pay for subscriptions, and are isolated from family support systems.

## Goals
1. US remote role ($70K–$150K) within 12 months
2. YC W2027 application (500+ WAU by Month 10)
3. Stripe Atlas incorporation at 200+ active users
4. Build in public anonymously — attract US recruiters

---

## Tech Stack (FINAL — Do Not Change)

### Frontend
- Next.js 14+ (App Router), TypeScript strict mode
- Tailwind CSS, shadcn/ui (New York style, zinc base)
- React Query (@tanstack/react-query)
- Recharts (health tracking charts)
- next-themes, Lucide React, date-fns
- BlockNote (@blocknote/react) — rich text editor

### Authentication
- Better Auth (better-auth) — self-hosted, MIT licensed, FREE
- Sessions: HTTP-only cookies (NOT localStorage)
- Google OAuth + email/password + email verification
- Prisma models: User, Session, Account, Verification
- Route: POST /api/auth/[...all] (Better Auth catch-all)
- Docs: betterauth.dev/docs

### Backend
- Next.js Route Handlers (webhooks, tokens, signed URLs)
- Next.js Server Actions (all CRUD — Zod validated)

### Real-Time Chat
- Socket.io (standalone Node.js + Express)
- Deployed as Docker container on DigitalOcean App Platform
- JWT auth on handshake, messages persisted to Postgres

### Video Calls
- LiveKit (open-source WebRTC, Apache 2.0)
- @livekit/components-react (client)
- livekit-server-sdk (server token generation)
- LiveKit Cloud free tier (dev) → DO Droplet $12/mo (prod)

### Database
- Supabase Postgres + Prisma ORM
- All queries typed via Prisma generated types

### File Storage
- DigitalOcean Spaces (S3-compatible, $5/mo)
- SDK: @aws-sdk/client-s3
- Flow: client → signed URL → upload to Spaces → store URL in DB

### Email
- Resend + react-email (free: 100/day)

### Caching & Rate Limiting
- Upstash Redis (@upstash/redis, @upstash/ratelimit)
- Posts: 10/day, Comments: 50/day, Messages: 100/day

### Monitoring & Analytics
- Sentry (@sentry/nextjs) — errors
- PostHog (posthog-js) — product analytics

### Hosting
- Vercel — Next.js frontend (free)
- DigitalOcean App Platform — Socket.io ($5/mo)
- DigitalOcean Droplet — LiveKit ($12/mo)
- DigitalOcean Spaces — files ($5/mo)

### Infrastructure
- Terraform (DigitalOcean provider)
- GitHub Actions — CI/CD

---

## Folder Structure
```
mamacircle/
├── CLAUDE.md
├── .claude/
│   ├── PRD.md (this file)
│   ├── SPRINT-TRACKER.md
│   ├── DESIGN-SCREENS.md
│   ├── DECISIONS.md
│   └── agents/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── socket-server/
│   ├── src/index.ts
│   ├── Dockerfile
│   └── package.json
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── sign-in/
│   │   │   ├── sign-up/
│   │   │   └── verify-email/
│   │   ├── (protected)/
│   │   │   ├── community/
│   │   │   ├── profile/
│   │   │   ├── members/
│   │   │   ├── messages/
│   │   │   ├── circles/
│   │   │   ├── track/
│   │   │   ├── settings/
│   │   │   └── admin/
│   │   ├── api/
│   │   │   ├── auth/[...all]/route.ts
│   │   │   ├── livekit/token/route.ts
│   │   │   └── upload/signed-url/route.ts
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── JourneyBadge.tsx
│   │   ├── JourneyStageWidget.tsx
│   │   ├── PostCard.tsx
│   │   ├── MemberCard.tsx
│   │   ├── CircleCard.tsx
│   │   ├── MedicalDisclaimer.tsx
│   │   └── navigation/
│   ├── lib/
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── auth-client.ts
│   │   ├── storage.ts
│   │   ├── notifications.ts
│   │   ├── rate-limit.ts
│   │   └── validators/
│   ├── server/
│   │   ├── actions/
│   │   └── queries/
│   ├── hooks/
│   ├── types/
│   └── data/
│       └── pregnancy-weeks.json
└── terraform/
```

---

## Database Schema (Complete)

### Better Auth Models
```prisma
model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  emailVerified Boolean   @default(false)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  bio               String?
  pregnancyStage    String?   // trying_naturally | fertility_treatment | trimester1 | trimester2 | trimester3 | postpartum | supporter
  dueDate           DateTime?
  location          String?
  interests         String[]
  role              String    @default("member") // member | admin | banned
  isPrivate         Boolean   @default(false)
  isDeleted         Boolean   @default(false)
  notificationPrefs Json?
  sessions    Session[]
  accounts    Account[]
  posts                 Post[]
  comments              Comment[]
  likes                 Like[]
  bookmarks             Bookmark[]
  circleMembers         CircleMember[]
  notifications         Notification[]
  reportsFiled          Report[]                  @relation("reporter")
  sentMessages          Message[]                 @relation("sender")
  conversations         ConversationParticipant[]
  symptomLogs           SymptomLog[]
  weightLogs            WeightLog[]
  kickSessions          KickSession[]
  contractionSessions   ContractionSession[]
  cycleEntries          CycleEntry[]
  fertilityMilestones   FertilityMilestone[]
  @@index([email])
  @@index([pregnancyStage])
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  token     String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([userId])
  @@index([token])
}

model Account {
  id                    String    @id @default(cuid())
  userId                String
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  accountId             String
  providerId            String
  accessToken           String?
  refreshToken          String?
  accessTokenExpiresAt  DateTime?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt
  @@unique([providerId, accountId])
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

### Community Models
```prisma
model Post {
  id            String    @id @default(cuid())
  authorId      String
  author        User      @relation(fields: [authorId], references: [id])
  title         String
  content       Json
  contentText   String
  category      String    // question | experience | tip | support
  tags          String[]
  imageUrls     String[]
  likesCount    Int       @default(0)
  commentsCount Int       @default(0)
  isPublished   Boolean   @default(true)
  isFlagged     Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  comments  Comment[]
  likes     Like[]
  bookmarks Bookmark[]
  @@index([createdAt(sort: Desc)])
  @@index([authorId])
  @@index([category])
}

model Comment {
  id        String    @id @default(cuid())
  postId    String
  post      Post      @relation(fields: [postId], references: [id])
  authorId  String
  author    User      @relation(fields: [authorId], references: [id])
  content   String
  parentId  String?
  parent    Comment?  @relation("replies", fields: [parentId], references: [id])
  replies   Comment[] @relation("replies")
  createdAt DateTime  @default(now())
  @@index([postId, createdAt])
}

model Like {
  id     String @id @default(cuid())
  postId String
  post   Post   @relation(fields: [postId], references: [id])
  userId String
  user   User   @relation(fields: [userId], references: [id])
  @@unique([postId, userId])
}

model Bookmark {
  id        String   @id @default(cuid())
  postId    String
  userId    String
  createdAt DateTime @default(now())
  @@unique([postId, userId])
}
```

### Messaging Models
```prisma
model Conversation {
  id            String    @id @default(cuid())
  lastMessageAt DateTime  @default(now())
  createdAt     DateTime  @default(now())
  participants ConversationParticipant[]
  messages     Message[]
  @@index([lastMessageAt(sort: Desc)])
}

model ConversationParticipant {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  userId         String
  user           User         @relation(fields: [userId], references: [id])
  lastReadAt     DateTime     @default(now())
  @@unique([conversationId, userId])
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  senderId       String
  sender         User         @relation("sender", fields: [senderId], references: [id])
  content        String
  imageUrl       String?
  isRead         Boolean      @default(false)
  createdAt      DateTime     @default(now())
  @@index([conversationId, createdAt])
}
```

### Circle Models
```prisma
model Circle {
  id                   String    @id @default(cuid())
  name                 String
  description          String
  hostId               String
  category             String    // support_group | qa | casual | expert_talk
  pregnancyStageFilter String?
  maxMembers           Int       @default(10)
  scheduledAt          DateTime
  isRecurring          Boolean   @default(false)
  recurrenceRule       String?
  livekitRoomName      String?
  status               String    @default("draft")
  createdAt            DateTime  @default(now())
  members CircleMember[]
  @@index([scheduledAt(sort: Asc)])
  @@index([status])
}

model CircleMember {
  id         String   @id @default(cuid())
  circleId   String
  circle     Circle   @relation(fields: [circleId], references: [id])
  userId     String
  role       String   @default("member")
  rsvpStatus String   @default("going")
  joinedAt   DateTime @default(now())
  @@unique([circleId, userId])
}
```

### Health Tracking Models
```prisma
model SymptomLog {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  logDate   DateTime
  symptoms  String[]
  mood      String?
  notes     String?
  createdAt DateTime @default(now())
  @@unique([userId, logDate])
  @@index([userId, logDate(sort: Desc)])
}

model WeightLog {
  id        String   @id @default(cuid())
  userId    String
  weightKg  Float
  logDate   DateTime
  notes     String?
  createdAt DateTime @default(now())
  @@index([userId, logDate(sort: Desc)])
}

model KickSession {
  id          String      @id @default(cuid())
  userId      String
  user        User        @relation(fields: [userId], references: [id])
  startedAt   DateTime
  endedAt     DateTime?
  kickCount   Int         @default(0)
  targetKicks Int         @default(10)
  kicks       KickEvent[]
  createdAt   DateTime    @default(now())
}

model KickEvent {
  id            String      @id @default(cuid())
  kickSessionId String
  kickSession   KickSession @relation(fields: [kickSessionId], references: [id])
  kickedAt      DateTime    @default(now())
}

model ContractionSession {
  id           String        @id @default(cuid())
  userId       String
  user         User          @relation(fields: [userId], references: [id])
  startedAt    DateTime
  endedAt      DateTime?
  contractions Contraction[]
  createdAt    DateTime      @default(now())
}

model Contraction {
  id                   String             @id @default(cuid())
  contractionSessionId String
  contractionSession   ContractionSession @relation(fields: [contractionSessionId], references: [id])
  startedAt            DateTime
  endedAt              DateTime?
  durationSeconds      Int?
  intervalSeconds      Int?
}

model CycleEntry {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  cycleStart  DateTime
  cycleEnd    DateTime?
  cycleLength Int?
  periodFlow  String?
  notes       String?
  createdAt   DateTime  @default(now())
  @@index([userId, cycleStart(sort: Desc)])
}

model FertilityMilestone {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  type      String   // injection_start | egg_retrieval | embryo_transfer | two_week_wait_start | pregnancy_test | beta_hcg | ultrasound | cycle_cancelled | other
  date      DateTime
  notes     String?
  result    String?  // positive | negative | pending
  createdAt DateTime @default(now())
  @@index([userId, date(sort: Desc)])
}

model Notification {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  type      String
  title     String
  body      String
  link      String?
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())
  @@index([userId, isRead, createdAt(sort: Desc)])
}

model Report {
  id         String    @id @default(cuid())
  reporterId String
  reporter   User      @relation("reporter", fields: [reporterId], references: [id])
  targetType String
  targetId   String
  reason     String
  details    String?
  status     String    @default("pending")
  resolvedBy String?
  createdAt  DateTime  @default(now())
  resolvedAt DateTime?
  @@index([status, createdAt])
}
```

---

## API Routes
```
POST /api/auth/[...all]        Better Auth catch-all
GET  /api/livekit/token        Generate LiveKit access token
POST /api/upload/signed-url    Generate DO Spaces signed URL
GET  /api/socket/auth          Socket.io JWT handshake validation
```

## Server Actions (All Zod-validated)
```
completeOnboarding, updateProfile, deleteAccount
createPost, updatePost, deletePost
createComment, toggleLike, toggleBookmark
startConversation
createCircle, updateCircleStatus, rsvpCircle, cancelRsvp
logSymptoms, logWeight
startKickSession, recordKick, endKickSession
startContractionSession, recordContractionStart, recordContractionEnd
addCycleEntry, addFertilityMilestone
createReport, resolveReport
markNotificationsRead, updateNotificationPreferences
```

## Environment Variables
```
DATABASE_URL
BETTER_AUTH_SECRET
NEXT_PUBLIC_APP_URL
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
LIVEKIT_API_KEY
LIVEKIT_API_SECRET
NEXT_PUBLIC_LIVEKIT_URL
NEXT_PUBLIC_SOCKET_URL
DO_SPACES_KEY
DO_SPACES_SECRET
DO_SPACES_BUCKET
DO_SPACES_ENDPOINT
DO_SPACES_CDN_URL
RESEND_API_KEY
RESEND_FROM_EMAIL
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
NEXT_PUBLIC_SENTRY_DSN
NEXT_PUBLIC_POSTHOG_KEY
NEXT_PUBLIC_POSTHOG_HOST
```

## Journey Stages
```
trying_naturally      → Trying to conceive naturally
fertility_treatment   → IVF, IUI, assisted reproduction
trimester1            → 0-12 weeks pregnant
trimester2            → 13-27 weeks pregnant
trimester3            → 28-40 weeks pregnant
postpartum            → After birth
supporter             → Partner, family, doula
```