'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CommentItem } from '@/components/post-detail/comment-item';
import type { CommentThread } from '@/server/queries/comment';

export function CommentList({
  comments,
  postId,
  viewer,
}: {
  comments: CommentThread[];
  postId: string;
  viewer: { displayAlias: string; image: string | null };
}) {
  const router = useRouter();
  const [replyingToId, setReplyingToId] = useState<string | null>(null);

  if (comments.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No replies yet — sometimes it just takes a little time to find the right words.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          postId={postId}
          viewer={viewer}
          isReplying={replyingToId === comment.id}
          onReplyClick={() => setReplyingToId(comment.id)}
          onReplyCancel={() => setReplyingToId(null)}
          onReplySuccess={() => {
            setReplyingToId(null);
            router.refresh();
          }}
        />
      ))}
    </div>
  );
}
