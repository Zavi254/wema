'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

const RESEND_COOLDOWN_SECONDS = 60;

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const [cooldown, setCooldown] = useState(0);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleResend() {
    if (!email || cooldown > 0 || isSending) return;

    setIsSending(true);
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: '/community',
    });
    setIsSending(false);

    if (error) {
      toast.error(error.message ?? "That didn't go through — please try again.");
      return;
    }

    toast.success('Verification email sent.');
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  return (
    <main className="flex w-full max-w-[420px] flex-col items-center rounded-xl border border-border bg-card p-8 text-center">
      <div className="mb-6 flex items-center gap-2">
        <span className="text-xl font-semibold text-primary">🌸</span>
        <span className="text-xl font-semibold text-primary">MamaCircle</span>
      </div>

      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <Mail className="h-6 w-6 text-primary" />
      </div>

      <h1 className="mb-2 text-xl font-semibold text-foreground">Check your email</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        {email ? (
          <>
            We sent a verification link to{' '}
            <span className="font-medium text-foreground">{email}</span>. Click the link
            to activate your account.
          </>
        ) : (
          'We sent you a verification link. Click it to activate your account.'
        )}
      </p>

      <div className="mb-6 w-full space-y-1.5">
        <button
          type="button"
          onClick={handleResend}
          disabled={!email || cooldown > 0 || isSending}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-border bg-card text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
        >
          {cooldown > 0
            ? `Resend available in ${cooldown}s`
            : isSending
              ? 'Sending…'
              : 'Resend verification email'}
        </button>
        <p className="text-xs text-muted-foreground">You can resend once every minute</p>
      </div>

      <p className="text-sm text-muted-foreground">
        Wrong email?{' '}
        <Link href="/sign-up" className="font-semibold text-primary hover:underline">
          Sign up again
        </Link>
      </p>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Suspense fallback={null}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
