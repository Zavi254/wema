'use client';

import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { PostCard } from '@/components/PostCard';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { loadFeedPage } from '@/server/actions/feed';
import type { FeedPage } from '@/server/queries/feed';
import type { FeedFilters } from '@/lib/validators/post';

export function FeedList({ filters, initialPage }: { filters: FeedFilters; initialPage: FeedPage }) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isSentinelVisible = useIntersectionObserver(sentinelRef);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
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
    initialData: { pages: [initialPage], pageParams: [null] },
    initialDataUpdatedAt: () => Date.now(),
  });

  useEffect(() => {
    if (isSentinelVisible && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [isSentinelVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const posts = data.pages.flatMap((page) => page.items);

  return (
    <div className="flex flex-col gap-4">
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
