'use server';

import { redirect } from 'next/navigation';
import { treeifyError } from 'zod';
import type { Block } from '@blocknote/core';
import type { Prisma } from '@/generated/prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createPostSchema } from '@/lib/validators/post';
import { UPLOAD_PATH_PREFIXES } from '@/lib/validators/upload';
import { extractPlainText } from '@/lib/blocknote-text';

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
  if (contentText.length < 20) {
    return { error: 'Post content is too short' };
  }

  const post = await db.post.create({
    data: {
      authorId: user.id,
      title: data.title,
      content: data.content as Prisma.InputJsonValue,
      contentText,
      category: data.category,
      tags: data.tags,
      imageUrls: data.imageUrls,
    },
  });

  redirect(`/community/${post.id}`);
}
