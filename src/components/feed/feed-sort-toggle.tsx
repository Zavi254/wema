import Link from 'next/link';
import { cn } from '@/lib/utils';
import { FEED_SORTS, buildFeedHref, type FeedFilters, type FeedSort } from '@/lib/validators/post';

const SORT_LABELS: Record<FeedSort, string> = {
  newest: 'Newest',
  liked: 'Most liked',
  discussed: 'Most discussed',
};

export function FeedSortToggle({ filters }: { filters: FeedFilters }) {
  return (
    <nav aria-label="Sort posts" className="flex flex-wrap gap-2">
      {FEED_SORTS.map((sort) => {
        const isActive = filters.sort === sort;

        return (
          <Link
            key={sort}
            href={buildFeedHref(filters, { sort })}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm transition-colors',
              isActive
                ? 'border-foreground bg-foreground font-semibold text-background'
                : 'border-border font-medium text-muted-foreground hover:border-border-strong hover:text-foreground',
            )}
          >
            {SORT_LABELS[sort]}
          </Link>
        );
      })}
    </nav>
  );
}
