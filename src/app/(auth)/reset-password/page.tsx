'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { FieldError } from '@/components/field-error';
import { useFieldErrors } from '@/hooks/use-field-errors';
import { resetPasswordSchema } from '@/lib/validators/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, applyResult, clearField } = useFieldErrors<{
    password: string;
    confirmPassword: string;
  }>();

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!token) {
      toast.error('This reset link is invalid or has expired.');
      return;
    }

    const result = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!applyResult(result)) return;

    setIsSubmitting(true);

    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });

    setIsSubmitting(false);

    if (error) {
      toast.error(error.message ?? "That didn't go through — please try again.");
      return;
    }

    toast.success('Password reset. Please sign in.');
    router.push('/sign-in');
  }

  return (
    <main className="flex w-full max-w-[420px] flex-col items-center rounded-xl border border-border bg-card p-8 text-center">
      <div className="mb-6 flex items-center gap-2">
        <span className="text-xl font-semibold text-primary">🌸</span>
        <span className="text-xl font-semibold text-primary">MamaCircle</span>
      </div>

      {!token ? (
        <>
          <h1 className="mb-2 text-xl font-semibold text-foreground">Invalid link</h1>
          <p className="mb-8 text-sm text-muted-foreground">
            This password reset link is invalid or has expired.
          </p>
          <Link
            href="/forgot-password"
            className="flex h-10 w-full items-center justify-center rounded-lg border border-border bg-card text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Request a new link
          </Link>
        </>
      ) : (
        <>
          <div className="mb-8 text-center">
            <h1 className="mb-1 text-xl font-semibold text-foreground">
              Set a new password
            </h1>
            <p className="text-sm text-muted-foreground">
              Choose a new password for your account
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="w-full space-y-4 text-left">
            <div className="space-y-1">
              <Label htmlFor="password" className="sr-only">
                New password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="New password"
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
              {errors.password ? (
                <FieldError message={errors.password} />
              ) : (
                <p className="ml-1 text-xs text-muted-foreground">At least 8 characters</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirmPassword" className="sr-only">
                Confirm new password
              </Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearField('confirmPassword');
                }}
              />
              <FieldError message={errors.confirmPassword} />
            </div>

            <Button type="submit" size="md" disabled={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? 'Resetting…' : 'Reset password'}
            </Button>
          </form>
        </>
      )}
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Suspense fallback={null}>
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}
