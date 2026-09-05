// TEMPORARY test scaffold for visually verifying DueDateCountdown's states.
// Delete this file once confirmed.
import { DueDateCountdown } from '@/components/DueDateCountdown';

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <p className="mb-2 text-xs text-muted-foreground">In progress (24 weeks, due in ~16 weeks)</p>
        <DueDateCountdown dueDate={addDays(119)} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Due today</p>
        <DueDateCountdown dueDate={addDays(0)} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Overdue by 1 day</p>
        <DueDateCountdown dueDate={addDays(-1)} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Overdue by 8 days</p>
        <DueDateCountdown dueDate={addDays(-8)} />
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Null due date (should render nothing below this line)</p>
        <DueDateCountdown dueDate={null} />
      </div>
    </div>
  );
}
