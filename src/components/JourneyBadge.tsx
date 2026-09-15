import { cn } from '@/lib/utils';
import type { PregnancyStage } from '@/lib/validators/profile';

export const BADGE_STYLES: Record<PregnancyStage, { bg: string; text: string; border: string }> = {
  trying_naturally: { bg: '#F3E8FF', text: '#7C3AED', border: '#DDD6FE' },
  fertility_treatment: { bg: '#FCE7F3', text: '#BE185D', border: '#FBCFE8' },
  trimester1: { bg: '#DCFCE7', text: '#15803D', border: '#BBF7D0' },
  trimester2: { bg: '#FFF4E6', text: '#C2410C', border: '#FDBA74' },
  trimester3: { bg: '#FFE4E6', text: '#BE123C', border: '#FECDD3' },
  postpartum: { bg: '#FEF9C3', text: '#A16207', border: '#FDE047' },
  supporter: { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC' },
};

export const BADGE_LABELS: Record<PregnancyStage, string> = {
  trying_naturally: 'Trying Naturally',
  fertility_treatment: 'Fertility Treatment',
  trimester1: 'First Trimester',
  trimester2: 'Second Trimester',
  trimester3: 'Third Trimester',
  postpartum: 'Postpartum',
  supporter: 'Supporter',
};

export function JourneyBadge({
  pregnancyStage,
  className,
}: {
  pregnancyStage: PregnancyStage;
  className?: string;
}) {
  const style = BADGE_STYLES[pregnancyStage];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[20px] border px-2.5 py-0.5 text-xs font-semibold',
        className,
      )}
      style={{
        backgroundColor: style.bg,
        color: style.text,
        borderColor: style.border,
      }}
    >
      {BADGE_LABELS[pregnancyStage]}
    </span>
  );
}
