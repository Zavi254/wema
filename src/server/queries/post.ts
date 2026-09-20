import { db } from '@/lib/db';
import { isPregnancyStage } from '@/lib/validators/profile';
import { isPostCategory } from '@/lib/validators/post';
import type { PregnancyStage } from '@/lib/validators/profile';
import type { PostCategory } from '@/lib/validators/post';
import type { Prisma } from '@/generated/prisma/client';

export type PostDetail = {
  id: string;
  title: string;
  content: Prisma.JsonValue;
  contentText: string;
  category: PostCategory;
  tags: string[];
  imageUrls: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: Date;
  authorId: string;
  author: {
    displayAlias: string;
    image: string | null;
    pregnancyStage: PregnancyStage | null;
  };
  isLiked: boolean;
  isBookmarked: boolean;
};

export async function getPostById(postId: string, viewerId: string): Promise<PostDetail | null> {
  const row = await db.post.findUnique({
    where: { id: postId, isPublished: true },
    select: {
      id: true,
      title: true,
      content: true,
      contentText: true,
      category: true,
      tags: true,
      imageUrls: true,
      likesCount: true,
      commentsCount: true,
      createdAt: true,
      authorId: true,
      author: {
        select: {
          displayAlias: true,
          image: true,
          pregnancyStage: true,
        },
      },
    },
  });

  if (!row || !isPostCategory(row.category)) return null;

  const [like, bookmark] = await Promise.all([
    db.like.findUnique({
      where: { postId_userId: { postId: row.id, userId: viewerId } },
      select: { id: true },
    }),
    db.bookmark.findUnique({
      where: { postId_userId: { postId: row.id, userId: viewerId } },
      select: { id: true },
    }),
  ]);

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    contentText: row.contentText,
    category: row.category,
    tags: row.tags,
    imageUrls: row.imageUrls,
    likesCount: row.likesCount,
    commentsCount: row.commentsCount,
    createdAt: row.createdAt,
    authorId: row.authorId,
    author: {
      displayAlias: row.author.displayAlias ?? 'Member',
      image: row.author.image,
      pregnancyStage: isPregnancyStage(row.author.pregnancyStage) ? row.author.pregnancyStage : null,
    },
    isLiked: like !== null,
    isBookmarked: bookmark !== null,
  };
}
