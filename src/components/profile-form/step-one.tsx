'use client';

import { useRef } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FieldError } from '@/components/field-error';
import { useAvatarUpload } from '@/hooks/use-avatar-upload';
import { BIO_MAX_LENGTH } from '@/lib/validators/profile';
import type { OnboardingFormState, OnboardingAction } from './onboarding-state';

type StepOneProps = {
  state: OnboardingFormState;
  dispatch: React.Dispatch<OnboardingAction>;
  sectionHeading?: boolean;
};

export function StepOne({ state, dispatch, sectionHeading = false }: StepOneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { status, upload } = useAvatarUpload((publicUrl) => {
    dispatch({ type: 'SET_AVATAR_URL', avatarUrl: publicUrl });
  });

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) upload(file);
  }

  return (
    <div className="space-y-6">
      {sectionHeading ? (
        <h2 className="text-lg font-semibold text-foreground">Profile</h2>
      ) : (
        <div className="text-center">
          <h1 className="text-xl font-semibold text-foreground">
            Let&apos;s set up your profile
          </h1>
          <p className="text-sm text-muted-foreground">
            Tell the community a bit about yourself
          </p>
        </div>
      )}

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={status.kind === 'uploading'}
          aria-label="Upload profile photo"
          className="flex h-[120px] w-[120px] flex-col items-center justify-center rounded-full border-2 border-dashed border-primary bg-primary-subtle transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-50"
          style={
            state.avatarUrl
              ? {
                  backgroundImage: `url(${state.avatarUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          {status.kind === 'uploading' ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : !state.avatarUrl ? (
            <>
              <Camera className="mb-1 h-8 w-8 text-primary" />
              <span className="text-xs font-semibold text-primary">Upload photo</span>
            </>
          ) : null}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileSelected}
        />
        {status.kind === 'error' ? (
          <div className="mt-2 max-w-[280px] text-center">
            <FieldError message={status.message} />
          </div>
        ) : (
          <span className="mt-2 text-xs text-muted-foreground">JPG, PNG, or WEBP — max 4MB</span>
        )}
        {state.avatarUrl && status.kind !== 'uploading' ? (
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_AVATAR_URL', avatarUrl: null })}
            className="mt-2 text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            Remove photo
          </button>
        ) : null}
      </div>

      <div className="space-y-1">
        <Label htmlFor="name">Your name</Label>
        <Input
          id="name"
          type="text"
          autoComplete="name"
          value={state.name}
          onChange={(e) => dispatch({ type: 'SET_NAME', name: e.target.value })}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="displayAlias">Display name</Label>
        <Input
          id="displayAlias"
          type="text"
          placeholder="Amara from London"
          value={state.displayAlias}
          onChange={(e) =>
            dispatch({ type: 'SET_DISPLAY_ALIAS', displayAlias: e.target.value })
          }
        />
        <p className="text-xs text-muted-foreground">
          This is how you&apos;ll appear on posts, comments, and your profile.
          Pick something you&apos;ll recognize as you — you can always change
          it later.
        </p>
      </div>

      <div className="space-y-1">
        <Label htmlFor="bio">About you</Label>
        <Textarea
          id="bio"
          rows={4}
          maxLength={BIO_MAX_LENGTH}
          placeholder="Tell the community a bit about yourself..."
          value={state.bio}
          onChange={(e) => dispatch({ type: 'SET_BIO', bio: e.target.value })}
        />
        <div className="flex justify-end">
          <span className="text-xs text-muted-foreground">
            {state.bio.length} / {BIO_MAX_LENGTH}
          </span>
        </div>
      </div>
    </div>
  );
}