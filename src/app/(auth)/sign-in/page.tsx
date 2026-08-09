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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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

        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={handleGoogleSignIn}
          className="mb-6 w-full gap-3 [&_svg]:size-5"
        >
          <GoogleIcon />
          <span className="text-sm font-medium text-muted-foreground">
            Continue with Google
          </span>
        </Button>

        <div className="relative mb-6 flex w-full items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <span className="relative bg-card px-3 text-xs text-muted-foreground">or</span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="w-full space-y-6">
          <div className="space-y-1">
            <Label htmlFor="email" className="sr-only">
              Your email address
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearField('email');
              }}
            />
            <FieldError message={errors.email} />
          </div>

          <div className="space-y-1">
            <Label htmlFor="password" className="sr-only">
              Your password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearField('password');
                }}
                className="pr-10"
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

          <Button type="submit" size="md" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </Button>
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
