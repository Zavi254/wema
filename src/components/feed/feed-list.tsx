'use client';

import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useInfiniteQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import { Loader2, MessagesSquare, SearchX } from 'lucide-react';
import { toast } from 'sonner';
import { PostCard } from '@/components/PostCard';
import { buttonVariants } from '@/components/ui/button';
import { PostCardSkeleton } from '@/components/feed/post-card-skeleton';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { useLikePostMutation } from '@/hooks/use-like-post-mutation';
import { loadFeedPage } from '@/server/actions/feed';
import { toggleBookmark } from '@/server/actions/bookmark';
import { findListedPost, patchListedPost } from '@/lib/post-list-cache';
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
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => ['feed', filters] as const, [filters]);

  const isInitialFilters = filtersEqual(filters, initialFilters);
  const seed = useMemo(
    () => (isInitialFilters ? { pages: [initialPage], pageParams: [null] } : undefined),
    [isInitialFilters, initialPage],
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } = useInfiniteQuery({
    queryKey,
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

  const likeMutation = useLikePostMutation(queryKey, [['saved']]);

  const bookmarkMutation = useMutation({
    mutationFn: async (vars: { postId: string; bookmarked: boolean }) => {
      const result = await toggleBookmark(vars);
      if ('error' in result) {
        throw new Error(
          typeof result.error === 'string' ? result.error : 'Could not update your bookmark',
        );
      }
      return result.data;
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey });
      const current = findListedPost(queryClient.getQueryData<InfiniteData<FeedPage>>(queryKey), vars.postId);
      const previousBookmarked = current?.isBookmarked ?? false;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchListedPost(old, vars.postId, { isBookmarked: vars.bookmarked }),
      );
      return { postId: vars.postId, previousBookmarked };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
          patchListedPost(old, context.postId, { isBookmarked: context.previousBookmarked }),
        );
      }
      toast.error('Could not update your bookmark');
    },
    onSuccess: (data, vars) => {
      if (!data) return;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchListedPost(old, vars.postId, { isBookmarked: data.isBookmarked }),
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['saved'] });
    },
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
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    const isFiltered = filters.category !== null || filters.stage !== null || filters.search !== null;

    if (!isFiltered) {
      return (
        <div
          className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center"
          role="status"
          aria-live="polite"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-border-strong">
            <MessagesSquare size={24} />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold text-foreground">No posts yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Be the first to share something — a question, an update, or just how you&apos;re
              doing today.
            </p>
          </div>
          <Link href="/community/new" className={buttonVariants({ variant: 'outline', size: 'md' })}>
            Start a post
          </Link>
        </div>
      );
    }

    return (
      <div
        className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center"
        role="status"
        aria-live="polite"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-border-strong">
          <SearchX size={24} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-lg font-semibold text-foreground">No matches</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {filters.search
              ? `No posts match "${filters.search}". Try a different word, or clear your filters to see everything.`
              : 'Nothing matches these filters right now. Try a different combination, or clear them to see the full feed.'}
          </p>
        </div>
        <Link href="/community" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          Clear filters
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only" role="status" aria-live="polite">
        {posts.length} posts found
      </p>

      {posts.map(({ post, isLiked, isBookmarked }) => (
        <PostCard
          key={post.id}
          post={post}
          isLiked={isLiked}
          isBookmarked={isBookmarked}
          onLikeClick={() => likeMutation.mutate({ postId: post.id, liked: !isLiked })}
          onBookmarkClick={() => bookmarkMutation.mutate({ postId: post.id, bookmarked: !isBookmarked })}
        />
      ))}

      {hasNextPage && (
        <div ref={sentinelRef} className="flex justify-center py-4">
          {isFetchingNextPage && <Loader2 className="animate-spin text-muted-foreground" />}
        </div>
      )}
    </div>
  );
}
