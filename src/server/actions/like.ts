'use server';

import { treeifyError } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { toggleLikeSchema } from '@/lib/validators/post';
import { isRecordNotFoundError, isUniqueConstraintError } from '@/lib/prisma-errors';

export async function toggleLike(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = toggleLikeSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const { postId, liked } = parsed.data;

  try {
    if (liked) {
      const likesCount = await db.$transaction(async (tx) => {
        try {
          await tx.like.create({ data: { postId, userId: user.id } });
        } catch (err) {
          if (isUniqueConstraintError(err)) {
            // Already liked — idempotent no-op, don't double-increment.
            const post = await tx.post.findUniqueOrThrow({
              where: { id: postId },
              select: { likesCount: true },
            });
            return post.likesCount;
          }
          throw err;
        }

        const updated = await tx.post.update({
          where: { id: postId, isPublished: true },
          data: { likesCount: { increment: 1 } },
          select: { likesCount: true },
        });
        return updated.likesCount;
      });

      return { data: { likesCount, isLiked: true } };
    }

    const likesCount = await db.$transaction(async (tx) => {
      const result = await tx.like.deleteMany({ where: { postId, userId: user.id } });

      if (result.count === 0) {
        // Already unliked — idempotent no-op, don't double-decrement.
        const post = await tx.post.findUniqueOrThrow({
          where: { id: postId },
          select: { likesCount: true },
        });
        return post.likesCount;
      }

      const updated = await tx.post.update({
        where: { id: postId, isPublished: true },
        data: { likesCount: { decrement: 1 } },
        select: { likesCount: true },
      });
      return updated.likesCount;
    });

    return { data: { likesCount, isLiked: false } };
  } catch (err) {
    if (isRecordNotFoundError(err)) {
      return { error: 'That post is no longer available' };
    }
    throw err;
  }
}
