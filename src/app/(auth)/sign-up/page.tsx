'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import posthog from 'posthog-js';
import { signUp, signIn } from '@/lib/auth-client';
import { GoogleIcon } from '@/components/google-icon';
import { FieldError } from '@/components/field-error';
import { useFieldErrors } from '@/hooks/use-field-errors';
import { signUpSchema } from '@/lib/validators/auth';

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, applyResult, clearField } = useFieldErrors<{
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }>();

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = signUpSchema.safeParse({ name, email, password, confirmPassword });
    if (!applyResult(result)) return;

    setIsSubmitting(true);

    const { error } = await signUp.email({ name, email, password });

    if (error) {
      setIsSubmitting(false);
      toast.error(
        error.message ?? "We couldn't create your account just now. Please try again.",
      );
      return;
    }

    posthog.capture('sign_up_email_submitted');
    toast.success('Welcome to MamaCircle! Check your email to verify your account.');
    router.push(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  async function handleGoogleSignUp() {
    posthog.capture('sign_up_google_clicked');
    await signIn.social({ provider: 'google', callbackURL: '/community' });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <main className="w-full max-w-[420px] rounded-xl border border-border bg-card p-8 text-center">
        <div className="mb-6 flex items-center justify-center gap-1">
          <span className="text-xl font-semibold text-primary">🌸</span>
          <span className="text-xl font-semibold text-primary">MamaCircle</span>
        </div>

        <header className="mb-8">
          <h1 className="mb-1 text-xl font-semibold text-foreground">Join MamaCircle</h1>
          <p className="text-sm text-muted-foreground">
            Connect with women who understand your journey
          </p>
        </header>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          className="mb-6 flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-border bg-card transition-colors hover:bg-muted"
        >
          <GoogleIcon />
          <span className="text-sm font-medium text-muted-foreground">
            Continue with Google
          </span>
        </button>

        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <span className="relative bg-card px-3 text-xs text-muted-foreground">or</span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 text-left">
          <div className="space-y-1">
            <label
              htmlFor="name"
              className="ml-1 text-xs font-semibold tracking-wide text-muted-foreground"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearField('name');
              }}
              className="h-10 w-full rounded-lg border border-border bg-card px-4 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <FieldError message={errors.name} />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="email"
              className="ml-1 text-xs font-semibold tracking-wide text-muted-foreground"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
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
            <label
              htmlFor="password"
              className="ml-1 text-xs font-semibold tracking-wide text-muted-foreground"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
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
            {errors.password ? (
              <FieldError message={errors.password} />
            ) : (
              <p className="ml-1 text-xs text-muted-foreground">At least 8 characters</p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="confirmPassword"
              className="ml-1 text-xs font-semibold tracking-wide text-muted-foreground"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearField('confirmPassword');
              }}
              className="h-10 w-full rounded-lg border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <FieldError message={errors.confirmPassword} />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-[#B8395D] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          >
            {isSubmitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <footer className="mt-8 space-y-4">
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/sign-in" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <p className="px-4 text-[11px] leading-relaxed text-muted-foreground">
            By joining, you agree to our{' '}
            <a href="#" className="underline hover:text-foreground">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="underline hover:text-foreground">
              Privacy Policy
            </a>
            .
          </p>
        </footer>
      </main>
    </div>
  );
}
