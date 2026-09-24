'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PostCard } from '@/components/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { loadFeedPage } from '@/server/actions/feed';
import { toggleLike } from '@/server/actions/like';
import { toggleBookmark } from '@/server/actions/bookmark';
import type { FeedPage, FeedPost } from '@/server/queries/feed';
import type { FeedFilters } from '@/lib/validators/post';

function filtersEqual(a: FeedFilters, b: FeedFilters): boolean {
  return a.category === b.category && a.stage === b.stage && a.sort === b.sort && a.search === b.search;
}

type FeedPostPatch = Partial<Pick<FeedPost, 'isLiked' | 'isBookmarked'>> & { likesCount?: number };

function findFeedPost(
  data: InfiniteData<FeedPage> | undefined,
  postId: string,
): FeedPost | undefined {
  return data?.pages.flatMap((page) => page.items).find((item) => item.post.id === postId);
}

function patchFeedPost(
  data: InfiniteData<FeedPage> | undefined,
  postId: string,
  patch: FeedPostPatch,
): InfiniteData<FeedPage> | undefined {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.map((item) =>
        item.post.id === postId
          ? {
              ...item,
              ...(patch.isLiked !== undefined && { isLiked: patch.isLiked }),
              ...(patch.isBookmarked !== undefined && { isBookmarked: patch.isBookmarked }),
              post:
                patch.likesCount !== undefined
                  ? { ...item.post, likesCount: patch.likesCount }
                  : item.post,
            }
          : item,
      ),
    })),
  };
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

  const likeMutation = useMutation({
    mutationFn: async (vars: { postId: string; liked: boolean }) => {
      const result = await toggleLike(vars);
      if ('error' in result) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Could not update your like');
      }
      return result.data;
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey });
      const current = findFeedPost(queryClient.getQueryData<InfiniteData<FeedPage>>(queryKey), vars.postId);
      const previousLiked = current?.isLiked ?? false;
      const previousCount = current?.post.likesCount ?? 0;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchFeedPost(old, vars.postId, {
          isLiked: vars.liked,
          likesCount: previousCount + (vars.liked ? 1 : -1),
        }),
      );
      return { postId: vars.postId, previousLiked, previousCount };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
          patchFeedPost(old, context.postId, {
            isLiked: context.previousLiked,
            likesCount: context.previousCount,
          }),
        );
      }
      toast.error('Could not update your like');
    },
    onSuccess: (data, vars) => {
      if (!data) return;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchFeedPost(old, vars.postId, { isLiked: data.isLiked, likesCount: data.likesCount }),
      );
    },
  });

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
      const current = findFeedPost(queryClient.getQueryData<InfiniteData<FeedPage>>(queryKey), vars.postId);
      const previousBookmarked = current?.isBookmarked ?? false;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchFeedPost(old, vars.postId, { isBookmarked: vars.bookmarked }),
      );
      return { postId: vars.postId, previousBookmarked };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
          patchFeedPost(old, context.postId, { isBookmarked: context.previousBookmarked }),
        );
      }
      toast.error('Could not update your bookmark');
    },
    onSuccess: (data, vars) => {
      if (!data) return;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchFeedPost(old, vars.postId, { isBookmarked: data.isBookmarked }),
      );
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
