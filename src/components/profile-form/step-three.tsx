'use client';

import { INTERESTS, MIN_INTERESTS } from '@/lib/validators/profile';
import type { OnboardingFormState, OnboardingAction } from './onboarding-state';

type StepThreeProps = {
  state: OnboardingFormState;
  dispatch: React.Dispatch<OnboardingAction>;
  sectionHeading?: boolean;
};

export function StepThree({ state, dispatch, sectionHeading = false }: StepThreeProps) {
  const selectedCount = state.interests.length;
  const remaining = MIN_INTERESTS - selectedCount;

  return (
    <div className="space-y-6">
      {sectionHeading ? (
        <h2 className="text-lg font-semibold text-foreground">Interests</h2>
      ) : (
        <div className="text-center">
          <h1 className="text-xl font-semibold text-foreground">What interests you?</h1>
          <p className="text-sm text-muted-foreground">
            Pick a few topics — we&apos;ll use these to connect you with the
            right conversations and circles.
          </p>
        </div>
      )}

      <div role="group" aria-label="Interests" className="flex flex-wrap gap-2">
        {INTERESTS.map((interest) => {
          const selected = state.interests.includes(interest);
          return (
            <button
              key={interest}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => dispatch({ type: 'TOGGLE_INTEREST', interest })}
              className={`rounded-[20px] border px-4 py-2.5 text-sm transition-colors ${selected
                ? 'border-primary bg-secondary font-medium text-primary'
                : 'border-border bg-card text-foreground hover:bg-muted'
                }`}
            >
              {interest}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className={remaining > 0 ? 'text-sm text-muted-foreground' : 'text-sm text-primary'}>
        {selectedCount === 0
          ? `Pick at least ${MIN_INTERESTS} so we can connect you with the right circles.`
          : remaining > 0
            ? `${remaining} more to help us connect you`
            : 'Perfect — you can always add more later.'}
      </p>
    </div>
  );
}