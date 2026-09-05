// TEMPORARY test scaffold for visually verifying JourneyBadge's 7 variants.
// Delete this file once confirmed.
import { JourneyBadge } from '@/components/JourneyBadge';
import { PREGNANCY_STAGES } from '@/lib/validators/profile';

export default function SettingsPage() {
  return (
    <div className="flex flex-wrap gap-3 p-8">
      {PREGNANCY_STAGES.map((stage) => (
        <JourneyBadge key={stage} pregnancyStage={stage} />
      ))}
    </div>
  );
}
