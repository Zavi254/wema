'use server';

import { treeifyError } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { feedPageSchema } from '@/lib/validators/post';
import { getFeedPosts } from '@/server/queries/feed';

export async function loadFeedPage(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = feedPageSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  return {
    data: await getFeedPosts(user.id, {
      cursor: parsed.data.cursor,
      category: parsed.data.category ?? null,
      stage: parsed.data.stage ?? null,
      sort: parsed.data.sort,
      search: parsed.data.search ?? null,
    }),
  };
}
