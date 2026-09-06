'use client';

import { addWeeks, format } from 'date-fns';
import { Heart, Stethoscope, Sprout, Sun, Flower2, Sparkles, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DUE_DATE_STAGES,
  TREATMENT_TYPES,
  type PregnancyStage,
} from '@/lib/validators/profile';
import type { OnboardingFormState, OnboardingAction } from './onboarding-state';

type StepTwoProps = {
  state: OnboardingFormState;
  dispatch: React.Dispatch<OnboardingAction>;
  sectionHeading?: boolean;
};

const STAGE_CARDS: readonly {
  value: PregnancyStage;
  label: string;
  subtext?: string;
  icon: LucideIcon;
}[] = [
  { value: 'trying_naturally', label: 'Trying Naturally', subtext: 'Also called TTC', icon: Heart },
  {
    value: 'fertility_treatment',
    label: 'Fertility Treatment',
    subtext: 'IVF, IUI & more',
    icon: Stethoscope,
  },
  { value: 'trimester1', label: 'First Trimester', subtext: '0–12 weeks', icon: Sprout },
  { value: 'trimester2', label: 'Second Trimester', subtext: '13–27 weeks', icon: Sun },
  { value: 'trimester3', label: 'Third Trimester', subtext: '28–40 weeks', icon: Flower2 },
  { value: 'postpartum', label: 'Postpartum', icon: Sparkles },
  {
    value: 'supporter',
    label: 'Supporter',
    subtext: 'Partner, Family & Friends',
    icon: Users,
  },
];

const MIN_DUE_DATE = format(addWeeks(new Date(), -2), 'yyyy-MM-dd');
const MAX_DUE_DATE = format(addWeeks(new Date(), 40), 'yyyy-MM-dd');

export function StepTwo({ state, dispatch, sectionHeading = false }: StepTwoProps) {
  const showDueDate = state.pregnancyStage
    ? DUE_DATE_STAGES.includes(state.pregnancyStage)
    : false;
  const showTreatmentType = state.pregnancyStage === 'fertility_treatment';

  return (
    <div className="space-y-6">
      {sectionHeading ? (
        <h2 className="text-lg font-semibold text-foreground">Your Journey</h2>
      ) : (
        <div className="text-center">
          <h1 className="text-xl font-semibold text-foreground">
            Where are you in your journey?
          </h1>
          <p className="text-sm text-muted-foreground">
            This helps us connect you with the right community. You can keep
            this private later if you&apos;d like — we&apos;ll never share it
            without your say.
          </p>
        </div>
      )}

      <div role="radiogroup" aria-label="Journey stage" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {STAGE_CARDS.map((card) => {
          const selected = state.pregnancyStage === card.value;
          const Icon = card.icon;
          return (
            <button
              key={card.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => dispatch({ type: 'SET_STAGE', pregnancyStage: card.value })}
              className={`flex flex-col items-center justify-center rounded-lg border p-4 text-center transition-colors ${selected
                ? 'border-primary bg-secondary'
                : 'border-border bg-card hover:bg-muted'
                }`}
            >
              <Icon className="mb-1.5 h-5 w-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">{card.label}</span>
              {card.subtext ? (
                <span className="mt-0.5 text-xs text-muted-foreground">{card.subtext}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="space-y-6 border-t border-border pt-6">
        {showDueDate ? (
          <div className="space-y-1">
            <Label htmlFor="dueDate">Estimated due date</Label>
            <Input
              id="dueDate"
              type="date"
              min={MIN_DUE_DATE}
              max={MAX_DUE_DATE}
              value={state.dueDate ?? ''}
              onChange={(e) =>
                dispatch({ type: 'SET_DUE_DATE', dueDate: e.target.value || null })
              }
            />
            <p className="text-xs text-muted-foreground">
              Your estimated date — we know this may change
            </p>
          </div>
        ) : null}

        {showTreatmentType ? (
          <div className="space-y-1">
            <Label htmlFor="treatmentType">Treatment type</Label>
            <Select
              value={state.treatmentType ?? ''}
              onValueChange={(value) =>
                dispatch({
                  type: 'SET_TREATMENT_TYPE',
                  treatmentType: value as (typeof TREATMENT_TYPES)[number],
                })
              }
            >
              <SelectTrigger id="treatmentType" className="w-full">
                <SelectValue placeholder="Select treatment type" />
              </SelectTrigger>
              <SelectContent>
                {TREATMENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="space-y-1">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            type="text"
            placeholder="City, Country"
            autoComplete="address-level2"
            value={state.location}
            onChange={(e) => dispatch({ type: 'SET_LOCATION', location: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}