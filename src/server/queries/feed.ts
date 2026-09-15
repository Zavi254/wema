import { db } from '@/lib/db';
import type { Prisma } from '@/generated/prisma/client';
import { isPregnancyStage } from '@/lib/validators/profile';
import { isPostCategory, FEED_PAGE_SIZE, type FeedFilters, type FeedSort } from '@/lib/validators/post';
import type { PostCardPost } from '@/components/PostCard';

export type FeedPost = {
  post: PostCardPost;
  isLiked: boolean;
  isBookmarked: boolean;
};

export type FeedPage = {
  items: FeedPost[];
  nextCursor: string | null;
};

const FEED_ORDER_BY: Record<FeedSort, Prisma.PostOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }, { id: 'desc' }],
  liked: [{ likesCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
  discussed: [{ commentsCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
};

export async function getFeedPosts(
  viewerId: string,
  opts: { cursor: string | null } & FeedFilters,
): Promise<FeedPage> {
  const { cursor, category, stage, sort, search } = opts;

  const rows = await db.post.findMany({
    where: {
      isPublished: true,
      ...(category ? { category } : {}),
      ...(stage ? { authorStageAtPost: stage } : {}),
      // Unindexed ILIKE-equivalent substring match — fine at current scale
      // (a handful of posts). Revisit in Sprint 10 (alongside S10-18/S10-19)
      // once real volume exists; prefer Postgres native full-text search
      // (tsvector + GIN) over pg_trgm, since contentText is prose.
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { contentText: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    orderBy: FEED_ORDER_BY[sort],
    take: FEED_PAGE_SIZE,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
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
  });

  // Derived from the raw (pre-category-filter) rows, so a single malformed
  // row can never silently truncate the page count or stall pagination.
  const lastRow = rows.length === FEED_PAGE_SIZE ? rows[rows.length - 1] : undefined;
  const nextCursor = lastRow ? lastRow.id : null;

  if (rows.length === 0) return { items: [], nextCursor: null };

  const postIds = rows.map((row) => row.id);

  const [likes, bookmarks] = await Promise.all([
    db.like.findMany({
      where: { userId: viewerId, postId: { in: postIds } },
      select: { postId: true },
    }),
    db.bookmark.findMany({
      where: { userId: viewerId, postId: { in: postIds } },
      select: { postId: true },
    }),
  ]);

  const likedIds = new Set(likes.map((l) => l.postId));
  const bookmarkedIds = new Set(bookmarks.map((b) => b.postId));

  const items: FeedPost[] = [];

  for (const row of rows) {
    if (!isPostCategory(row.category)) continue;

    items.push({
      post: {
        id: row.id,
        title: row.title,
        contentText: row.contentText,
        category: row.category,
        imageUrls: row.imageUrls,
        likesCount: row.likesCount,
        commentsCount: row.commentsCount,
        createdAt: row.createdAt,
        author: {
          displayAlias: row.author.displayAlias ?? 'Member',
          image: row.author.image,
          pregnancyStage: isPregnancyStage(row.author.pregnancyStage) ? row.author.pregnancyStage : null,
        },
      },
      isLiked: likedIds.has(row.id),
      isBookmarked: bookmarkedIds.has(row.id),
    });
  }

  return { items, nextCursor };
}
