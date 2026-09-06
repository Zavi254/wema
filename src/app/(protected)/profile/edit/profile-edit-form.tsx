'use client';

import { useReducer, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { onboardingReducer, type OnboardingFormState } from '@/components/profile-form/onboarding-state';
import { StepOne } from '@/components/profile-form/step-one';
import { StepTwo } from '@/components/profile-form/step-two';
import { StepThree } from '@/components/profile-form/step-three';
import { MIN_INTERESTS } from '@/lib/validators/profile';
import { updateProfile } from '@/server/actions/profile';

export function ProfileEditForm({ initialState }: { initialState: OnboardingFormState }) {
  const router = useRouter();
  const [state, dispatch] = useReducer(onboardingReducer, initialState);
  const [isSubmitting, startTransition] = useTransition();

  const canSave =
    state.name.trim().length > 0 &&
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
    </div>
  );
}
