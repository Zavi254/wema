'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buildFeedHref, type FeedFilters } from '@/lib/validators/post';
import { PREGNANCY_STAGES } from '@/lib/validators/profile';
import { BADGE_STYLES, BADGE_LABELS } from '@/components/JourneyBadge';

export function FeedStageFilter({ filters }: { filters: FeedFilters }) {
  const activeStage = filters.stage;
  const triggerStyle = activeStage ? BADGE_STYLES[activeStage] : null;
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const details = detailsRef.current;
      if (details && details.open && !details.contains(event.target as Node)) {
        details.open = false;
      }
    }

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  function closeOnSelect() {
    if (detailsRef.current) detailsRef.current.open = false;
  }

  return (
    <nav aria-label="Filter posts by journey stage">
      <details ref={detailsRef} className="group relative w-fit">
        <summary
          className={cn(
            'flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
            !activeStage && 'border-border text-muted-foreground hover:bg-muted',
          )}
          style={
            triggerStyle
              ? {
                  backgroundColor: triggerStyle.bg,
                  color: triggerStyle.text,
                  borderColor: triggerStyle.border,
                }
              : undefined
          }
        >
          {activeStage ? BADGE_LABELS[activeStage] : 'All stages'}
          <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
        </summary>

        <div className="absolute left-0 top-full z-40 mt-2 flex min-w-48 flex-col gap-0.5 rounded-lg border border-border bg-card p-1 shadow-none">
          <Link
            href={buildFeedHref(filters, { stage: null })}
            aria-current={activeStage === null ? 'page' : undefined}
            onClick={closeOnSelect}
            className={cn(
              'rounded-md px-3 py-2 text-sm',
              activeStage === null
                ? 'bg-muted font-semibold text-foreground'
                : 'text-muted-foreground hover:bg-muted',
            )}
          >
            All stages
          </Link>

          {PREGNANCY_STAGES.map((stage) => {
            const isActive = activeStage === stage;

            return (
              <Link
                key={stage}
                href={buildFeedHref(filters, { stage })}
                aria-current={isActive ? 'page' : undefined}
                onClick={closeOnSelect}
                className={cn(
                  'rounded-md px-3 py-2 text-sm',
                  isActive ? 'bg-muted font-semibold text-foreground' : 'text-muted-foreground hover:bg-muted',
                )}
              >
                {BADGE_LABELS[stage]}
              </Link>
            );
          })}
        </div>
      </details>
    </nav>
  );
}
