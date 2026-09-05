import { getPregnancyProgress } from '@/lib/pregnancy';

const RING_RADIUS = 15.9155; // makes the circle's circumference exactly 100, so stroke-dasharray can use a plain percentage

function overdueMessage(daysOverdue: number): string {
  if (daysOverdue <= 1) return 'Any day now';
  if (daysOverdue <= 3) {
    return `${daysOverdue} days past your due date — this is completely normal`;
  }
  return `${daysOverdue} days past your due date — many babies arrive after 40 weeks. You're not alone.`;
}

export function DueDateCountdown({ dueDate }: { dueDate: Date | null }) {
  const progress = getPregnancyProgress(dueDate);

  if (progress === null) return null;

  const percent = progress.status === 'overdue' ? 100 : progress.percent;
  const ringLabel = progress.status === 'overdue' ? '40 wks' : `${progress.displayWeek} wks`;

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-16 w-16 shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
          <path
            className="fill-none stroke-secondary"
            strokeWidth="3"
            d={`M18 2.0845 a ${RING_RADIUS} ${RING_RADIUS} 0 0 1 0 31.831 a ${RING_RADIUS} ${RING_RADIUS} 0 0 1 0 -31.831`}
          />
          <path
            className="fill-none stroke-primary transition-[stroke-dasharray] duration-300"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${percent}, 100`}
            d={`M18 2.0845 a ${RING_RADIUS} ${RING_RADIUS} 0 0 1 0 31.831 a ${RING_RADIUS} ${RING_RADIUS} 0 0 1 0 -31.831`}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-primary">
          {ringLabel}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        {progress.status === 'overdue' ? (
          <span className="text-sm font-semibold text-foreground">
            {overdueMessage(progress.daysOverdue)}
          </span>
        ) : (
          <>
            <span className="text-sm font-semibold text-foreground">
              Week {progress.displayWeek} of 40
            </span>
            <span className="text-xs text-muted-foreground">
              {progress.weeksToGo} week{progress.weeksToGo === 1 ? '' : 's'} to go
            </span>
          </>
        )}
      </div>
    </div>
  );
}
