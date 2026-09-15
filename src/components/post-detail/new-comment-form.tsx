'use client';

import { useRouter } from 'next/navigation';
import { CommentForm } from '@/components/post-detail/comment-form';

export function NewCommentForm({
  postId,
  viewer,
}: {
  postId: string;
  viewer: { displayAlias: string; image: string | null };
}) {
  const router = useRouter();

  return (
    <CommentForm postId={postId} parentId={null} viewer={viewer} onSuccess={() => router.refresh()} />
  );
}
