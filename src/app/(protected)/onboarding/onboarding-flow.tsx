'use client';

import { useReducer } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  initialOnboardingState,
  onboardingReducer,
  type OnboardingFormState,
  type OnboardingAction,
} from './onboarding-state';
import { StepOne } from './step-one';

type StepProps = {
  state: OnboardingFormState;
  dispatch: React.Dispatch<OnboardingAction>;
};

function StepTwo({ state }: StepProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground">Step 2: Your journey</h2>
      <p className="text-sm text-muted-foreground">
        Stage: {state.pregnancyStage ?? '(not selected yet)'}
      </p>
    </div>
  );
}

function StepThree({ state }: StepProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground">Step 3: Your interests</h2>
      <p className="text-sm text-muted-foreground">
        {state.interests.length} interest{state.interests.length === 1 ? '' : 's'} selected
      </p>
    </div>
  );
}

const STEP_COMPONENTS = { 1: StepOne, 2: StepTwo, 3: StepThree } as const;

// Step state is deliberately client-only (useReducer, no store, no
// persistence) — lost on a hard refresh, but survives step-to-step
// navigation because Next.js keeps this component mounted across
// searchParam-only changes (same position in the render tree). If
// /onboarding/page.tsx ever splits into per-step route segments, that
// guarantee breaks and this needs to move to a layout-level provider.
export function OnboardingFlow({ step }: { step: 1 | 2 | 3 }) {
  const router = useRouter();
  const [state, dispatch] = useReducer(onboardingReducer, initialOnboardingState);

  const StepComponent = STEP_COMPONENTS[step];
  const canGoNext = step !== 1 || state.name.trim().length > 0;

  function goToStep(nextStep: number) {
    router.push(`/onboarding?step=${nextStep}`);
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center p-4">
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
            onClick={() => goToStep(step + 1)}
            disabled={step === 3 || !canGoNext}
          >
            {step === 3 ? 'Finish (coming soon)' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
}