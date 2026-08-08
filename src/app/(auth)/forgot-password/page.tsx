'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { FieldError } from '@/components/field-error';
import { useFieldErrors } from '@/hooks/use-field-errors';
import { forgotPasswordSchema } from '@/lib/validators/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { errors, applyResult, clearField } = useFieldErrors<{ email: string }>();

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = forgotPasswordSchema.safeParse({ email });
    if (!applyResult(result)) return;

    setIsSubmitting(true);

    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: '/reset-password',
    });

    setIsSubmitting(false);

    if (error) {
      toast.error(error.message ?? "That didn't go through — please try again.");
      return;
    }

    setIsSent(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <main className="flex w-full max-w-[420px] flex-col items-center rounded-xl border border-border bg-card p-8 text-center">
        <div className="mb-6 flex items-center gap-2">
          <span className="text-xl font-semibold text-primary">🌸</span>
          <span className="text-xl font-semibold text-primary">MamaCircle</span>
        </div>

        {isSent ? (
          <>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h1 className="mb-2 text-xl font-semibold text-foreground">Check your email</h1>
            <p className="mb-8 text-sm text-muted-foreground">
              If an account exists for{' '}
              <span className="font-medium text-foreground">{email}</span>, we sent a link
              to reset your password.
            </p>
          </>
        ) : (
          <>
            <div className="mb-8 text-center">
              <h1 className="mb-1 text-xl font-semibold text-foreground">
                Forgot your password?
              </h1>
              <p className="text-sm text-muted-foreground">
                Enter your email and we&apos;ll send you a reset link
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="w-full space-y-6">
              <div className="space-y-1 text-left">
                <label htmlFor="email" className="sr-only">
                  Your email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearField('email');
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <FieldError message={errors.email} />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-[#B8395D] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
              >
                {isSubmitting ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          </>
        )}

        <p className="mt-8 text-sm text-muted-foreground">
          Remembered your password?{' '}
          <Link href="/sign-in" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
