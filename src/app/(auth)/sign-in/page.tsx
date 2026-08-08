'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { signIn } from '@/lib/auth-client';
import { GoogleIcon } from '@/components/google-icon';
import { FieldError } from '@/components/field-error';
import { useFieldErrors } from '@/hooks/use-field-errors';
import { signInSchema } from '@/lib/validators/auth';

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, applyResult, clearField } = useFieldErrors<{
    email: string;
    password: string;
  }>();

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = signInSchema.safeParse({ email, password });
    if (!applyResult(result)) return;

    setIsSubmitting(true);

    const { error } = await signIn.email({ email, password });

    if (error) {
      setIsSubmitting(false);
      if (error.code === 'EMAIL_NOT_VERIFIED') {
        router.push(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }
      toast.error(error.message ?? "That email and password don't match. Try again?");
      return;
    }

    // isSubmitting intentionally stays true here — the button stays disabled
    // until navigation completes, so a slow redirect doesn't look like a
    // dropped click and invite a double-submit.
    router.push('/community');
  }

  async function handleGoogleSignIn() {
    await signIn.social({ provider: 'google', callbackURL: '/community' });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <main className="flex w-full max-w-[420px] flex-col items-center rounded-xl border border-border bg-card p-8">
        <div className="mb-6 flex items-center gap-2">
          <span className="text-xl font-semibold text-primary">🌸</span>
          <span className="text-xl font-semibold text-primary">MamaCircle</span>
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-1 text-xl font-semibold text-foreground">Welcome back</h1>
          <p className="text-sm text-muted-foreground italic">
            Your circle is waiting for you
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="mb-6 flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-border bg-card transition-colors hover:bg-muted"
        >
          <GoogleIcon />
          <span className="text-sm font-medium text-muted-foreground">
            Continue with Google
          </span>
        </button>

        <div className="relative mb-6 flex w-full items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <span className="relative bg-card px-3 text-xs text-muted-foreground">or</span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="w-full space-y-6">
          <div className="space-y-1">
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

          <div className="space-y-1">
            <label htmlFor="password" className="sr-only">
              Your password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearField('password');
                }}
                className="h-10 w-full rounded-lg border border-border bg-card px-4 pr-10 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-primary"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <FieldError message={errors.password} />
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-10 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-[#B8395D] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            New to MamaCircle?{' '}
            <Link href="/sign-up" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
