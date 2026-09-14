import { db } from '@/lib/db';
import { isPregnancyStage } from '@/lib/validators/profile';
import { isPostCategory } from '@/lib/validators/post';
import type { PostCardPost } from '@/components/PostCard';

export type FeedPost = {
  post: PostCardPost;
  isLiked: boolean;
  isBookmarked: boolean;
};

export async function getFeedPosts(viewerId: string, limit = 20): Promise<FeedPost[]> {
  const rows = await db.post.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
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

  if (rows.length === 0) return [];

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

  const feedPosts: FeedPost[] = [];

  for (const row of rows) {
    if (!isPostCategory(row.category)) continue;

    feedPosts.push({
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

  return feedPosts;
}
