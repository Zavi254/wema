import { db } from '@/lib/db';
import { isPregnancyStage } from '@/lib/validators/profile';
import { isPostCategory, POST_CATEGORIES, SAVED_PAGE_SIZE, encodeSavedCursor } from '@/lib/validators/post';
import type { FeedPage, FeedPost } from '@/server/queries/feed';

export async function getSavedPosts(
  viewerId: string,
  cursor: { createdAt: Date; id: string } | null,
): Promise<FeedPage> {
  const rows = await db.bookmark.findMany({
    where: {
      userId: viewerId,
      post: { isPublished: true, category: { in: [...POST_CATEGORIES] } },
      ...(cursor
        ? {
            OR: [
              { createdAt: { lt: cursor.createdAt } },
              { createdAt: cursor.createdAt, id: { lt: cursor.id } },
            ],
          }
        : {}),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: SAVED_PAGE_SIZE + 1,
    select: {
      id: true,
      createdAt: true,
      post: {
        select: {
          id: true,
          title: true,
          contentText: true,
          category: true,
          imageUrls: true,
          likesCount: true,
          commentsCount: true,
          createdAt: true,
          author: {
            select: {
              displayAlias: true,
              image: true,
              pregnancyStage: true,
            },
          },
        },
      },
    },
  });

  const hasMore = rows.length > SAVED_PAGE_SIZE;
  const pageRows = hasMore ? rows.slice(0, SAVED_PAGE_SIZE) : rows;
  const lastRow = pageRows.at(-1);
  const nextCursor = hasMore && lastRow ? encodeSavedCursor(lastRow.createdAt, lastRow.id) : null;

  if (pageRows.length === 0) return { items: [], nextCursor: null };

  const postIds = pageRows.map((row) => row.post.id);

  const likes = await db.like.findMany({
    where: { userId: viewerId, postId: { in: postIds } },
    select: { postId: true },
  });
  const likedIds = new Set(likes.map((l) => l.postId));

  const items: FeedPost[] = [];

  for (const row of pageRows) {
    const post = row.post;
    if (!isPostCategory(post.category)) continue;

    items.push({
      post: {
        id: post.id,
        title: post.title,
        contentText: post.contentText,
        category: post.category,
        imageUrls: post.imageUrls,
        likesCount: post.likesCount,
        commentsCount: post.commentsCount,
        createdAt: post.createdAt,
        author: {
          displayAlias: post.author.displayAlias ?? 'Member',
          image: post.author.image,
          pregnancyStage: isPregnancyStage(post.author.pregnancyStage) ? post.author.pregnancyStage : null,
        },
      },
      isLiked: likedIds.has(post.id),
      isBookmarked: true,
    });
  }

  return { items, nextCursor };
}
