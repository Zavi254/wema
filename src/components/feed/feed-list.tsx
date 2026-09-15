'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery, keepPreviousData } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { PostCard } from '@/components/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { loadFeedPage } from '@/server/actions/feed';
import type { FeedPage } from '@/server/queries/feed';
import type { FeedFilters } from '@/lib/validators/post';

function filtersEqual(a: FeedFilters, b: FeedFilters): boolean {
  return a.category === b.category && a.stage === b.stage && a.sort === b.sort && a.search === b.search;
}

export function FeedList({
  filters,
  initialFilters,
  initialPage,
}: {
  filters: FeedFilters;
  initialFilters: FeedFilters;
  initialPage: FeedPage;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isSentinelVisible = useIntersectionObserver(sentinelRef);

  const isInitialFilters = filtersEqual(filters, initialFilters);
  const seed = useMemo(
    () => (isInitialFilters ? { pages: [initialPage], pageParams: [null] } : undefined),
    [isInitialFilters, initialPage],
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } = useInfiniteQuery({
    queryKey: ['feed', filters],
    queryFn: async ({ pageParam }) => {
      const result = await loadFeedPage({ cursor: pageParam, ...filters });
      if ('error' in result) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Could not load posts');
      }
      return result.data;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialData: seed,
    initialDataUpdatedAt: isInitialFilters ? () => Date.now() : undefined,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (isSentinelVisible && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [isSentinelVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const posts = data?.pages.flatMap((page) => page.items) ?? [];

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground" role="status" aria-live="polite">
        {filters.search
          ? `No posts match "${filters.search}" — try a different search or clear your filters.`
          : 'No posts here yet — try a different filter, or be the first to share something.'}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only" role="status" aria-live="polite">
        {posts.length} posts found
      </p>

      {posts.map(({ post, isLiked, isBookmarked }) => (
        <PostCard key={post.id} post={post} isLiked={isLiked} isBookmarked={isBookmarked} />
      ))}

      {hasNextPage && (
        <div ref={sentinelRef} className="flex justify-center py-4">
          {isFetchingNextPage && <Loader2 className="animate-spin text-muted-foreground" />}
        </div>
      )}
    </div>
  );
}
