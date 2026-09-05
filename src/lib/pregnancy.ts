import { differenceInCalendarDays } from 'date-fns';

const FULL_TERM_DAYS = 280; // 40 weeks, LMP-equivalent to due date
const MAX_PLAUSIBLE_DAYS = 294; // 42 weeks — medically normal upper bound for "overdue"

export type PregnancyProgress =
  | {
      status: 'in_progress';
      displayWeek: number; // "Week N of 40" — completed weeks + 1, matches how providers speak
      weeksToGo: number;
      percent: number; // ring fill, 0-100
    }
  | { status: 'overdue'; daysOverdue: number }
  | null;

function toUtcMidnight(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}


export function getPregnancyProgress(
  dueDate: Date | null,
  today: Date = new Date(),
): PregnancyProgress {
  if (dueDate === null) return null;

  const dueDateUtc = toUtcMidnight(dueDate);
  const todayUtc = toUtcMidnight(today);

  // Days completed since the LMP-equivalent start of pregnancy.
  const completedDays = FULL_TERM_DAYS - differenceInCalendarDays(dueDateUtc, todayUtc);

  if (completedDays < 0 || completedDays > MAX_PLAUSIBLE_DAYS) {
    return null;
  }

  if (completedDays > FULL_TERM_DAYS) {
    return { status: 'overdue', daysOverdue: completedDays - FULL_TERM_DAYS };
  }

  const completedWeeks = Math.floor(completedDays / 7);
  const displayWeek = Math.min(completedWeeks + 1, 40);
  const weeksToGo = Math.max(0, Math.ceil((FULL_TERM_DAYS - completedDays) / 7));
  const percent = Math.min(100, Math.round((completedDays / FULL_TERM_DAYS) * 100));

  return { status: 'in_progress', displayWeek, weeksToGo, percent };
}