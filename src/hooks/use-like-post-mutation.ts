import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData, QueryKey } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toggleLike } from '@/server/actions/like';
import { findListedPost, patchListedPost } from '@/lib/post-list-cache';
import type { FeedPage } from '@/server/queries/feed';

export function useLikePostMutation(queryKey: QueryKey, invalidateKeys: QueryKey[] = []) {
  const queryClient = useQueryClient();
  const latestRequestId = new Map<string, symbol>();

  return useMutation({
    mutationFn: async (vars: { postId: string; liked: boolean }) => {
      const result = await toggleLike(vars);
      if ('error' in result) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Could not update your like');
      }
      return result.data;
    },
    onMutate: async (vars) => {
      const requestId = Symbol('like-request');
      latestRequestId.set(vars.postId, requestId);

      await queryClient.cancelQueries({ queryKey });
      const current = findListedPost(queryClient.getQueryData<InfiniteData<FeedPage>>(queryKey), vars.postId);
      const previousLiked = current?.isLiked ?? false;
      const previousCount = current?.post.likesCount ?? 0;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchListedPost(old, vars.postId, {
          isLiked: vars.liked,
          likesCount: Math.max(0, previousCount + (vars.liked ? 1 : -1)),
        }),
      );
      return { postId: vars.postId, previousLiked, previousCount, requestId };
    },
    onError: (err, _vars, context) => {
      if (context && latestRequestId.get(context.postId) === context.requestId) {
        queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
          patchListedPost(old, context.postId, {
            isLiked: context.previousLiked,
            likesCount: context.previousCount,
          }),
        );
      }
      toast.error(err instanceof Error ? err.message : 'Could not update your like');
    },
    onSuccess: (data, vars, context) => {
      if (!data) return;
      if (latestRequestId.get(vars.postId) !== context.requestId) return;
      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) =>
        patchListedPost(old, vars.postId, {
          isLiked: data.isLiked,
          likesCount: Math.max(0, data.likesCount),
        }),
      );
    },
    onSettled: () => {
      for (const key of invalidateKeys) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
}
