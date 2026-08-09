'use client';

import { useReducer } from 'react';
import { useRouter } from 'next/navigation';
import {
  initialOnboardingState,
  onboardingReducer,
  type OnboardingFormState,
  type OnboardingAction,
} from './onboarding-state';

type StepProps = {
  state: OnboardingFormState;
  dispatch: React.Dispatch<OnboardingAction>;
};

function StepOne({ state }: StepProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground">Step 1: About you</h2>
      <p className="text-sm text-muted-foreground">
        Name: {state.name || '(not set yet)'}
      </p>
    </div>
  );
}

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

export function OnboardingFlow({ step }: { step: 1 | 2 | 3 }) {
  const router = useRouter();
  const [state, dispatch] = useReducer(onboardingReducer, initialOnboardingState);

  const StepComponent = STEP_COMPONENTS[step];

  function goToStep(nextStep: number) {
    router.push(`/onboarding?step=${nextStep}`);
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col justify-center p-4">
      <div className="rounded-xl border border-border bg-card p-8">
        <StepComponent state={state} dispatch={dispatch} />

        <div className="mt-8 flex justify-between">
          <button
            type="button"
            onClick={() => goToStep(step - 1)}
            disabled={step === 1}
            className="h-10 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => goToStep(step + 1)}
            disabled={step === 3}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:bg-[#B8395D] disabled:pointer-events-none disabled:opacity-50"
          >
            {step === 3 ? 'Finish (coming soon)' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}