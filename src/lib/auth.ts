import { cache } from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { Resend } from 'resend';
import { db } from '@/lib/db';

// Constructed lazily inside each callback, not at module scope — Next.js's
// build-time static analysis evaluates this file's top level, and a missing
// env var there fails the build even when the route is never invoked.
function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await getResend().emails.send({
        from: process.env.RESEND_FROM_EMAIL as string,
        to: user.email,
        subject: 'Reset your Wema password',
        html: `<p>Click the link below to reset your password:</p><p><a href="${url}">${url}</a></p>`,
      });
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await getResend().emails.send({
        from: process.env.RESEND_FROM_EMAIL as string,
        to: user.email,
        subject: 'Verify your Wema email',
        html: `<p>Welcome to Wema! Click the link below to verify your email:</p><p><a href="${url}">${url}</a></p>`,
      });
    },
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  trustedOrigins: [
    'https://www.wema.health',
    'https://wema.health',
    'https://mamacircle.vercel.app',
  ],
});

// Wrapped in React's cache() so multiple calls within the same request
// (e.g. requireAuth() in a page plus a separate call in a layout) share
// one session lookup instead of each hitting the DB — per-request only,
// never leaks across requests/users.
export const getCurrentUser = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user ?? null;
});

export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/sign-in');
  }

  return user;
}