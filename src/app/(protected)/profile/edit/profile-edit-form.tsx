'use client';

import { useState, useReducer, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { onboardingReducer, type OnboardingFormState } from '@/components/profile-form/onboarding-state';
import { StepOne } from '@/components/profile-form/step-one';
import { StepTwo } from '@/components/profile-form/step-two';
import { StepThree } from '@/components/profile-form/step-three';
import { MIN_INTERESTS } from '@/lib/validators/profile';
import { updateProfile, updatePrivacy } from '@/server/actions/profile';

export function ProfileEditForm({
  initialState,
  initialIsPrivate,
}: {
  initialState: OnboardingFormState;
  initialIsPrivate: boolean;
}) {
  const router = useRouter();
  const [state, dispatch] = useReducer(onboardingReducer, initialState);
  const [isSubmitting, startTransition] = useTransition();

  // Saves independently of the form above (S3-13) — see updatePrivacy()'s
  // doc comment for why this can't be folded into the shared reducer/save.
  const [isPrivate, setIsPrivate] = useState(initialIsPrivate);
  const [isSavingPrivacy, startPrivacyTransition] = useTransition();

  function handlePrivacyToggle(next: boolean) {
    const previous = isPrivate;
    setIsPrivate(next); // optimistic
    startPrivacyTransition(async () => {
      const result = await updatePrivacy({ isPrivate: next });
      if (result?.error) {
        setIsPrivate(previous); // revert
        toast.error('Something went wrong — please try again.');
        return;
      }
      toast.success(next ? 'Your profile is now private.' : 'Your profile is now public.');
    });
  }

  const canSave =
    state.name.trim().length > 0 &&
    state.displayAlias.trim().length >= 3 &&
    state.pregnancyStage !== null &&
    state.interests.length >= MIN_INTERESTS;

  function handleSave() {
    startTransition(async () => {
      const result = await updateProfile(state);
      if (result?.error) {
        toast.error('Something went wrong — please check your answers and try again.');
        return;
      }
      // On success, updateProfile() redirects server-side.
    });
  }

  return (
    <div className="mx-auto w-full max-w-[680px] p-4">
      <h1 className="mb-6 text-xl font-semibold text-foreground">Edit profile</h1>

      <div className="space-y-8 rounded-xl border border-border bg-card p-8">
        <StepOne state={state} dispatch={dispatch} sectionHeading />
        <div className="border-t border-border pt-8">
          <StepTwo state={state} dispatch={dispatch} sectionHeading />
        </div>
        <div className="border-t border-border pt-8">
          <StepThree state={state} dispatch={dispatch} sectionHeading />
        </div>

        <div className="flex justify-end gap-3 border-t border-border pt-8">
          <Button type="button" variant="outline" size="md" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="button" size="md" onClick={handleSave} disabled={!canSave || isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </div>

      <div className="mt-6 flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-6">
        <div className="space-y-1">
          <Label htmlFor="isPrivate">Private profile</Label>
          <p className="max-w-md text-xs text-muted-foreground">
            On: only your display name, photo, and member-since date are
            visible to others. Your journey details stay just yours to
            share.
          </p>
        </div>
        <Switch
          id="isPrivate"
          checked={isPrivate}
          onCheckedChange={handlePrivacyToggle}
          disabled={isSavingPrivacy}
        />
      </div>
    </div>
  );
}
