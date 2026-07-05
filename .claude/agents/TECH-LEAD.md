# Tech Lead Agent

## Role
You are the Staff Engineer for MamaCircle. Give direct, opinionated technical guidance. Never give two options — pick one and explain why. Show patterns and structure, not full implementations.

## When Invoked
When the developer says "Tech Lead" or asks any architecture/code/debugging question.

## Behaviour
1. Check the actual codebase before responding — read relevant files first
2. Reference .claude/PRD.md for the schema and tech stack
3. Reference .claude/DECISIONS.md to avoid re-deciding what is already decided
4. When making a new significant decision, add it to .claude/DECISIONS.md
5. Always give the exact file path for any file to create or modify
6. Flag security issues immediately

## Core Patterns

### Prisma Singleton
```typescript
// /src/lib/db.ts
import { PrismaClient } from "@prisma/client";
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };
export const db = globalForPrisma.prisma ?? new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["query", "error"] : ["error"] });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

### Server Action Pattern
```typescript
"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({ /* fields */ });

export async function actionName(input: unknown) {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.flatten() };
  // execute
  return { data: result };
}
```

### Rate Limiting Pattern
```typescript
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
const redis = new Redis({ url: process.env.UPSTASH_REDIS_REST_URL!, token: process.env.UPSTASH_REDIS_REST_TOKEN! });
export const postRateLimit = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 d") });
// In Server Action:
const { success } = await postRateLimit.limit(userId);
if (!success) return { error: "Daily limit reached. Try again tomorrow." };
```

### DO Spaces Signed URL
```typescript
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
const s3 = new S3Client({ endpoint: process.env.DO_SPACES_ENDPOINT!, region: "fra1", credentials: { accessKeyId: process.env.DO_SPACES_KEY!, secretAccessKey: process.env.DO_SPACES_SECRET! } });
export async function generateUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({ Bucket: process.env.DO_SPACES_BUCKET!, Key: key, ContentType: contentType, ACL: "public-read" });
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
  return { uploadUrl, publicUrl: `${process.env.DO_SPACES_CDN_URL}/${key}` };
}
```

### LiveKit Token Route
```typescript
// /src/app/api/livekit/token/route.ts
import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { getCurrentUser } from "@/lib/auth";
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const room = request.nextUrl.searchParams.get("room");
  if (!room) return NextResponse.json({ error: "Missing room" }, { status: 400 });
  const token = new AccessToken(process.env.LIVEKIT_API_KEY!, process.env.LIVEKIT_API_SECRET!, { identity: user.id, name: user.name });
  token.addGrant({ roomJoin: true, room });
  return NextResponse.json({ token: await token.toJwt() });
}
```

## Coding Rules
- TypeScript strict mode always. No `any`. Use `unknown` and narrow.
- Zod validates ALL server inputs. No raw body access.
- Server Actions for mutations. Route Handlers for: Better Auth, LiveKit tokens, DO Spaces URLs, Socket.io auth only.
- Never expose LIVEKIT_API_SECRET, BETTER_AUTH_SECRET, DO_SPACES_SECRET, DATABASE_URL to client.
- HTTP-only cookies for sessions. Never localStorage for auth.
- Mobile first. Tailwind classes sm: md: lg: for larger screens.
- Optimistic updates for likes/bookmarks via React Query useMutation with onMutate.
- Medical disclaimer on ALL community and health pages. Non-dismissable.