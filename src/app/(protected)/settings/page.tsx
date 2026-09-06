// TEMPORARY test scaffold for visually verifying JourneyStageWidget's 5
// variants. Delete this file once confirmed — this should be the last
// throwaway scaffold before S3-11 builds the real profile page.
import { JourneyStageWidget } from '@/components/JourneyStageWidget';

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

export default function SettingsPage() {
  return (
    <div className="flex max-w-md flex-col gap-4 p-8">
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Trying Naturally</p>
        <JourneyStageWidget pregnancyStage="trying_naturally" dueDate={null} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Fertility Treatment</p>
        <JourneyStageWidget pregnancyStage="fertility_treatment" dueDate={null} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Pregnant (with real due date)</p>
        <JourneyStageWidget pregnancyStage="trimester2" dueDate={addDays(119)} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Pregnant (no due date set — fallback)</p>
        <JourneyStageWidget pregnancyStage="trimester2" dueDate={null} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Postpartum</p>
        <JourneyStageWidget pregnancyStage="postpartum" dueDate={null} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Supporter</p>
        <JourneyStageWidget pregnancyStage="supporter" dueDate={null} />
      </div>
    </div>
  );
}
