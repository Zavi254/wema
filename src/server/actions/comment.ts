'use server';

import { revalidatePath } from 'next/cache';
import { treeifyError } from 'zod';
import { Prisma } from '@/generated/prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createCommentSchema } from '@/lib/validators/post';

function isRecordNotFoundError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export async function createComment(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = createCommentSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const data = parsed.data;

  // A reply's parentId must: exist, belong to the same post, and itself be a
  // top-level comment — this app enforces exactly 1-level nesting server-side,
  // not just by omitting the "Reply" button on replies in the UI.
  if (data.parentId !== null) {
    const parent = await db.comment.findFirst({
      where: { id: data.parentId, postId: data.postId, parentId: null },
      select: { id: true },
    });
    if (!parent) {
      return { error: 'Could not reply to that comment' };
    }
  }

  try {
    const updated = await db.post.update({
      where: { id: data.postId, isPublished: true },
      data: {
        commentsCount: { increment: 1 },
        comments: {
          create: {
            content: data.content,
            authorId: user.id,
            parentId: data.parentId,
          },
        },
      },
      select: { commentsCount: true },
    });

    revalidatePath('/community');
    revalidatePath(`/community/${data.postId}`);

    return { data: { commentsCount: updated.commentsCount } };
  } catch (err) {
    if (isRecordNotFoundError(err)) {
      return { error: 'That post is no longer available' };
    }
    throw err;
  }
}
