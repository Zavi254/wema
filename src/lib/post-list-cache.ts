import type { InfiniteData } from '@tanstack/react-query';
import type { FeedPage, FeedPost } from '@/server/queries/feed';

type PostListPage = { items: FeedPost[]; nextCursor: string | null };

type PostListPatch = Partial<Pick<FeedPost, 'isLiked' | 'isBookmarked'>> & { likesCount?: number };

export function findListedPost(
  data: InfiniteData<FeedPage> | undefined,
  postId: string,
): FeedPost | undefined {
  return data?.pages.flatMap((page) => page.items).find((item) => item.post.id === postId);
}

export function patchListedPost<TPage extends PostListPage>(
  data: InfiniteData<TPage> | undefined,
  postId: string,
  patch: PostListPatch,
): InfiniteData<TPage> | undefined {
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

export function removeListedPost<TPage extends PostListPage>(
  data: InfiniteData<TPage> | undefined,
  postId: string,
): InfiniteData<TPage> | undefined {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter((item) => item.post.id !== postId),
    })),
  };
}
