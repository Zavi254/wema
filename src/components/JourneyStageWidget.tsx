import type { LucideIcon } from 'lucide-react';
import { Heart, Stethoscope, Sparkles, Users } from 'lucide-react';
import { DueDateCountdown } from '@/components/DueDateCountdown';
import { getPregnancyProgress } from '@/lib/pregnancy';
import { DUE_DATE_STAGES, type PregnancyStage } from '@/lib/validators/profile';

type WidgetVariant = 'ttc' | 'fertility_treatment' | 'pregnant' | 'postpartum' | 'supporter';

// Exhaustive over PREGNANCY_STAGES — adding/removing a stage without
// updating this map is a compile error, not a silent runtime gap.
const STAGE_VARIANT: Record<PregnancyStage, WidgetVariant> = {
  trying_naturally: 'ttc',
  fertility_treatment: 'fertility_treatment',
  trimester1: 'pregnant',
  trimester2: 'pregnant',
  trimester3: 'pregnant',
  postpartum: 'postpartum',
  supporter: 'supporter',
};

const VARIANT_STYLES: Record<
  WidgetVariant,
  { bg: string; border: string; icon: LucideIcon; iconColor: string }
> = {
  ttc: { bg: '#F3E8FF', border: '#DDD6FE', icon: Heart, iconColor: '#7C3AED' },
  fertility_treatment: {
    bg: '#FCE7F3',
    border: '#FBCFE8',
    icon: Stethoscope,
    iconColor: '#BE185D',
  },
  // Pregnant intentionally stays white/bg-card so the primary-colour ring is
  // the focal point, not the card background — the one variant that departs
  // from the tinted-card pattern the other 4 share.
  pregnant: { bg: '#FFFFFF', border: '#E8E5E0', icon: Heart, iconColor: 'var(--primary)' },
  postpartum: { bg: '#FEF9C3', border: '#FDE047', icon: Sparkles, iconColor: '#A16207' },
  supporter: { bg: '#E0F2FE', border: '#7DD3FC', icon: Users, iconColor: '#0369A1' },
};

// Static copy for stages with no tracked data source yet (cycle-day
// tracking is Sprint 9's CycleEntry model; postpartum week isn't tracked
// at all currently) — never fabricate a number here.
const STATIC_COPY: Partial<Record<WidgetVariant, { primary: string; secondary: string }>> = {
  ttc: { primary: 'Trying Naturally', secondary: "You're not alone in this" },
  // treatmentType (IVF/IUI/other) is deliberately never shown here — see
  // PROJECT-MANAGER.md backlog: "Treatment-type visibility opt-in".
  fertility_treatment: { primary: 'Fertility Treatment', secondary: 'One step at a time' },
  postpartum: { primary: 'Baby is here! ✨', secondary: 'Postpartum' },
  supporter: { primary: 'Supporter', secondary: 'Here for someone you love' },
};

export function JourneyStageWidget({
  pregnancyStage,
  dueDate,
}: {
  pregnancyStage: PregnancyStage;
  dueDate: Date | null;
}) {
  const variant = STAGE_VARIANT[pregnancyStage];
  const style = VARIANT_STYLES[variant];
  const Icon = style.icon;

  const progress = variant === 'pregnant' ? getPregnancyProgress(dueDate) : null;
  const isPregnancyStage = DUE_DATE_STAGES.includes(pregnancyStage);

  return (
    <div
      className="flex items-center gap-4 rounded-xl border p-4"
      style={{ backgroundColor: style.bg, borderColor: style.border }}
    >
      {variant === 'pregnant' && progress !== null ? (
        <DueDateCountdown dueDate={dueDate} />
      ) : (
        <>
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2"
            style={{ borderColor: style.iconColor }}
            aria-hidden="true"
          >
            <Icon className="h-5 w-5" style={{ color: style.iconColor }} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground">
              {variant === 'pregnant'
                ? // Progress came back null (no/implausible dueDate) for a
                  // pregnancy stage — fall back rather than render an
                  // empty card.
                  'Pregnant'
                : STATIC_COPY[variant]?.primary}
            </span>
            <span className="text-xs text-muted-foreground">
              {variant === 'pregnant' && isPregnancyStage
                ? 'Add your due date to see your countdown'
                : STATIC_COPY[variant]?.secondary}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
