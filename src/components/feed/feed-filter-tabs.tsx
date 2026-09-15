import Link from 'next/link';
import { cn } from '@/lib/utils';
import { POST_CATEGORIES, buildFeedHref, type FeedFilters } from '@/lib/validators/post';
import { POST_CATEGORY_STYLES, POST_CATEGORY_FILTER_LABELS } from '@/components/post-form/category-picker';

export function FeedFilterTabs({ filters }: { filters: FeedFilters }) {
  const activeCategory = filters.category;

  return (
    <nav aria-label="Filter posts by category" className="flex flex-wrap gap-2">
      <Link
        href={buildFeedHref(filters, { category: null })}
        aria-current={activeCategory === null ? 'page' : undefined}
        className={cn(
          'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
          activeCategory === null
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border text-muted-foreground hover:bg-muted',
        )}
      >
        All
      </Link>

      {POST_CATEGORIES.map((category) => {
        const isActive = activeCategory === category;
        const style = POST_CATEGORY_STYLES[category];

        return (
          <Link
            key={category}
            href={buildFeedHref(filters, { category })}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
              !isActive && 'border-border text-muted-foreground hover:bg-muted',
            )}
            style={
              isActive
                ? { backgroundColor: style.bg, color: style.text, borderColor: style.border }
                : undefined
            }
          >
            {POST_CATEGORY_FILTER_LABELS[category]}
          </Link>
        );
      })}
    </nav>
  );
}
