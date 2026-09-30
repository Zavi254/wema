'use client';

import { useReducer, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  createInitialOnboardingState,
  onboardingReducer,
} from '@/components/profile-form/onboarding-state';
import { StepOne } from '@/components/profile-form/step-one';
import { StepTwo } from '@/components/profile-form/step-two';
import { StepThree } from '@/components/profile-form/step-three';
import { ProgressBar } from './progress-bar';
import { MIN_INTERESTS } from '@/lib/validators/profile';
import { completeOnboarding } from '@/server/actions/profile';

const STEP_COMPONENTS = { 1: StepOne, 2: StepTwo, 3: StepThree } as const;

// Step state is deliberately client-only (useReducer, no store, no
// persistence) — lost on a hard refresh, but survives step-to-step
// navigation because Next.js keeps this component mounted across
// searchParam-only changes (same position in the render tree). If
// /onboarding/page.tsx ever splits into per-step route segments, that
// guarantee breaks and this needs to move to a layout-level provider.
export function OnboardingFlow({
  step,
  initialName,
}: {
  step: 1 | 2 | 3;
  initialName: string;
}) {
  const router = useRouter();
  const [state, dispatch] = useReducer(
    onboardingReducer,
    initialName,
    (name) => createInitialOnboardingState({ name }),
  );
  const [isSubmitting, startTransition] = useTransition();

  const StepComponent = STEP_COMPONENTS[step];
  const canGoNext =
    (step !== 1 ||
      (state.name.trim().length > 0 && state.displayAlias.trim().length >= 3)) &&
    (step !== 2 || state.pregnancyStage !== null) &&
    (step !== 3 || state.interests.length >= MIN_INTERESTS);

  function goToStep(nextStep: number) {
    router.push(`/onboarding?step=${nextStep}`);
  }

  function handleFinish() {
    startTransition(async () => {
      const result = await completeOnboarding(state);
      if (result?.error) {
        if (result.error === 'already_onboarded') {
          toast.error("Looks like you've already completed onboarding.");
          router.push('/community');
          return;
        }
        toast.error('Something went wrong — please check your answers and try again.');
      }
      // On success, completeOnboarding() redirects server-side — no client
      // navigation needed here.
    });
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[680px] flex-col justify-center p-4">
      <ProgressBar step={step} />
      <div className="rounded-xl border border-border bg-card p-8">
        <StepComponent state={state} dispatch={dispatch} />

        <div className="mt-8 flex justify-between">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => goToStep(step - 1)}
            disabled={step === 1}
          >
            Back
          </Button>
          <Button
            type="button"
            size="md"
            onClick={step === 3 ? handleFinish : () => goToStep(step + 1)}
            disabled={!canGoNext || isSubmitting}
          >
            {step === 3 ? (isSubmitting ? 'Finishing…' : 'Finish') : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
}