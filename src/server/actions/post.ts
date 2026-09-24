'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { treeifyError } from 'zod';
import type { Block } from '@blocknote/core';
import type { Prisma } from '@/generated/prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createPostSchema, updatePostSchema, deletePostSchema, CONTENT_MIN_LENGTH } from '@/lib/validators/post';
import { UPLOAD_PATH_PREFIXES } from '@/lib/validators/upload';
import { extractPlainText } from '@/lib/blocknote-text';
import { getAuthorStage } from '@/lib/onboarding-guard';
import { isRecordNotFoundError } from '@/lib/prisma-errors';

function assertOwnPostImageUrls(imageUrls: string[], userId: string): string | null {
  const expectedPrefix = `${process.env.DO_SPACES_CDN_URL}/${UPLOAD_PATH_PREFIXES.post}${userId}/`;
  const invalid = imageUrls.find((url) => !url.startsWith(expectedPrefix));
  return invalid ? 'Invalid image URL' : null;
}

export async function createPost(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = createPostSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const data = parsed.data;

  const imageError = assertOwnPostImageUrls(data.imageUrls, user.id);
  if (imageError) return { error: imageError };

  // Never trust client-submitted contentText — recompute from the blocks themselves.
  const contentText = extractPlainText(data.content as unknown as Block[]);
  if (contentText.length < CONTENT_MIN_LENGTH) {
    return { error: 'Post content is too short' };
  }

  // Snapshot the author's stage at this moment — never re-derived later, so a
  // future stage change (loss, treatment outcome, birth) can't retroactively
  // re-file an existing post. See DECISIONS.md.
  const authorStageAtPost = await getAuthorStage(user.id);

  const post = await db.post.create({
    data: {
      authorId: user.id,
      title: data.title,
      content: data.content as Prisma.InputJsonValue,
      contentText,
      category: data.category,
      tags: data.tags,
      imageUrls: data.imageUrls,
      authorStageAtPost,
    },
  });

  redirect(`/community/${post.id}`);
}

export async function updatePost(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = updatePostSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const data = parsed.data;

  const imageError = assertOwnPostImageUrls(data.imageUrls, user.id);
  if (imageError) return { error: imageError };

  const contentText = extractPlainText(data.content as unknown as Block[]);
  if (contentText.length < CONTENT_MIN_LENGTH) {
    return { error: 'Post content is too short' };
  }

  try {
    await db.post.update({
      where: { id: data.postId, authorId: user.id, isPublished: true },
      data: {
        title: data.title,
        content: data.content as Prisma.InputJsonValue,
        contentText,
        category: data.category,
        tags: data.tags,
        imageUrls: data.imageUrls,
      },
      select: { id: true },
    });
  } catch (err) {
    if (isRecordNotFoundError(err)) {
      return { error: "This post can't be edited right now" };
    }
    throw err;
  }

  revalidatePath('/community');
  revalidatePath(`/community/${data.postId}`);
  redirect(`/community/${data.postId}`);
}

export async function deletePost(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = deletePostSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const { postId } = parsed.data;

  try {
    await db.post.update({
      where: { id: postId, authorId: user.id, isPublished: true },
      data: { isPublished: false },
      select: { id: true },
    });
  } catch (err) {
    if (isRecordNotFoundError(err)) {
      return { error: 'This post is no longer available' };
    }
    throw err;
  }

  revalidatePath('/community');
  redirect('/community');
}
