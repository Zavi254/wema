'use client';

import { useMemo, useState } from 'react';
import { FeedSearchInput } from '@/components/feed/feed-search-input';
import { FeedList } from '@/components/feed/feed-list';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { FeedFilters } from '@/lib/validators/post';
import type { FeedPage } from '@/server/queries/feed';

export function FeedSearchAndList({
  initialFilters,
  initialPage,
  filtersSlot,
}: {
  initialFilters: FeedFilters;
  initialPage: FeedPage;
  filtersSlot: React.ReactNode;
}) {
  const [draft, setDraft] = useState(initialFilters.search ?? '');
  const debounced = useDebouncedValue(draft, 300);

  const filters = useMemo<FeedFilters>(
    () => ({ ...initialFilters, search: debounced || null }),
    [initialFilters, debounced],
  );

  return (
    <>
      <div className="sticky top-14 z-20 -mx-4 border-b border-border bg-background px-4 py-3 md:top-0 md:mx-0 md:rounded-lg md:border">
        <div className="flex flex-col gap-3">
          {filtersSlot}
          <FeedSearchInput value={draft} onChange={setDraft} />
        </div>
      </div>

      <FeedList filters={filters} initialFilters={initialFilters} initialPage={initialPage} />
    </>
  );
}
