import { db } from '@/lib/db';
import { isPregnancyStage } from '@/lib/validators/profile';
import { COMMENT_PAGE_SIZE } from '@/lib/validators/post';
import type { PregnancyStage } from '@/lib/validators/profile';

export type CommentAuthor = {
  displayAlias: string;
  image: string | null;
  pregnancyStage: PregnancyStage | null;
};

export type CommentReply = {
  id: string;
  content: string;
  createdAt: Date;
  author: CommentAuthor;
};

export type CommentThread = {
  id: string;
  content: string;
  createdAt: Date;
  author: CommentAuthor;
  replies: CommentReply[];
};

function toAuthor(row: {
  displayAlias: string | null;
  image: string | null;
  pregnancyStage: string | null;
}): CommentAuthor {
  return {
    displayAlias: row.displayAlias ?? 'Member',
    image: row.image,
    pregnancyStage: isPregnancyStage(row.pregnancyStage) ? row.pregnancyStage : null,
  };
}

export async function getCommentsForPost(postId: string): Promise<CommentThread[]> {
  const topLevel = await db.comment.findMany({
    where: { postId, parentId: null },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    take: COMMENT_PAGE_SIZE,
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: {
        select: { displayAlias: true, image: true, pregnancyStage: true },
      },
    },
  });

  if (topLevel.length === 0) return [];

  const topLevelIds = topLevel.map((c) => c.id);

  const replies = await db.comment.findMany({
    where: { parentId: { in: topLevelIds } },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      parentId: true,
      content: true,
      createdAt: true,
      author: {
        select: { displayAlias: true, image: true, pregnancyStage: true },
      },
    },
  });

  const repliesByParent = new Map<string, CommentReply[]>();
  for (const reply of replies) {
    if (!reply.parentId) continue;
    const list = repliesByParent.get(reply.parentId) ?? [];
    list.push({
      id: reply.id,
      content: reply.content,
      createdAt: reply.createdAt,
      author: toAuthor(reply.author),
    });
    repliesByParent.set(reply.parentId, list);
  }

  return topLevel.map((comment) => ({
    id: comment.id,
    content: comment.content,
    createdAt: comment.createdAt,
    author: toAuthor(comment.author),
    replies: repliesByParent.get(comment.id) ?? [],
  }));
}
