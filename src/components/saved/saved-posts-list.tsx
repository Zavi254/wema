'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import { Loader2, Bookmark } from 'lucide-react';
import { toast } from 'sonner';
import { PostCard } from '@/components/PostCard';
import { buttonVariants } from '@/components/ui/button';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { useLikePostMutation } from '@/hooks/use-like-post-mutation';
import { loadSavedPostsPage } from '@/server/actions/saved';
import { toggleBookmark } from '@/server/actions/bookmark';
import { removeListedPost } from '@/lib/post-list-cache';
import type { FeedPage } from '@/server/queries/feed';

const SAVED_QUERY_KEY = ['saved'] as const;

export function SavedPostsList({ initialPage }: { initialPage: FeedPage }) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isSentinelVisible = useIntersectionObserver(sentinelRef);
  const queryClient = useQueryClient();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: SAVED_QUERY_KEY,
    queryFn: async ({ pageParam }) => {
      const result = await loadSavedPostsPage({ cursor: pageParam });
      if ('error' in result) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Could not load saved posts');
      }
      return result.data;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialData: { pages: [initialPage], pageParams: [null] },
    initialDataUpdatedAt: () => Date.now(),
  });

  const likeMutation = useLikePostMutation(SAVED_QUERY_KEY, [['feed']]);

  const unbookmarkMutation = useMutation({
    mutationFn: async (vars: { postId: string }) => {
      const result = await toggleBookmark({ postId: vars.postId, bookmarked: false });
      if ('error' in result) {
        throw new Error(
          typeof result.error === 'string' ? result.error : 'Could not remove this bookmark',
        );
      }
      return result.data;
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: SAVED_QUERY_KEY });
      queryClient.setQueryData<InfiniteData<FeedPage>>(SAVED_QUERY_KEY, (old) =>
        removeListedPost(old, vars.postId),
      );
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: SAVED_QUERY_KEY });
      toast.error('Could not remove this bookmark');
    },
    onSuccess: (_data, vars) => {
      toast('Removed from saved', {
        action: {
          label: 'Undo',
          onClick: () => {
            void (async () => {
              const result = await toggleBookmark({ postId: vars.postId, bookmarked: true });
              if ('error' in result) {
                toast.error('Could not undo — try bookmarking it again');
                return;
              }
              void queryClient.invalidateQueries({ queryKey: SAVED_QUERY_KEY });
            })();
          },
        },
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  useEffect(() => {
    if (isSentinelVisible && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [isSentinelVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const posts = data?.pages.flatMap((page) => page.items) ?? [];

  if (posts.length === 0 && !hasNextPage) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted text-border-strong">
          <Bookmark size={24} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-lg font-semibold text-foreground">Nothing saved yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Bookmark a post and it&apos;ll be here when you&apos;re ready for it.
          </p>
        </div>
        <Link href="/community" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          Browse the feed
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {posts.map(({ post, isLiked }) => (
        <PostCard
          key={post.id}
          post={post}
          isLiked={isLiked}
          isBookmarked
          onLikeClick={() => likeMutation.mutate({ postId: post.id, liked: !isLiked })}
          onBookmarkClick={() => unbookmarkMutation.mutate({ postId: post.id })}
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
