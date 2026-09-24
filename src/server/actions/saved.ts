'use server';

import { treeifyError } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { savedPageSchema, decodeSavedCursor } from '@/lib/validators/post';
import { getSavedPosts } from '@/server/queries/saved';

export async function loadSavedPostsPage(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = savedPageSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const cursor = parsed.data.cursor ? decodeSavedCursor(parsed.data.cursor) : null;
  if (parsed.data.cursor && !cursor) {
    return { error: 'Invalid cursor' };
  }

  return { data: await getSavedPosts(user.id, cursor) };
}
