'use server';

import { treeifyError } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { toggleBookmarkSchema } from '@/lib/validators/post';

export async function toggleBookmark(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = toggleBookmarkSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const { postId, bookmarked } = parsed.data;

  if (bookmarked) {
    const post = await db.post.findUnique({
      where: { id: postId, isPublished: true },
      select: { id: true },
    });
    if (!post) {
      return { error: 'That post is no longer available' };
    }

    await db.bookmark.upsert({
      where: { postId_userId: { postId, userId: user.id } },
      create: { postId, userId: user.id },
      update: {},
    });

    return { data: { isBookmarked: true } };
  }

  await db.bookmark.deleteMany({ where: { postId, userId: user.id } });

  return { data: { isBookmarked: false } };
}
