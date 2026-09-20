'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { EngagementBar } from '@/components/EngagementBar';
import { toggleLike } from '@/server/actions/like';

export function PostEngagementBar({
  postId,
  initialLikesCount,
  initialIsLiked,
  commentsCount,
}: {
  postId: string;
  initialLikesCount: number;
  initialIsLiked: boolean;
  commentsCount: number;
}) {
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isPending, startTransition] = useTransition();

  function handleLikeClick() {
    if (isPending) return;

    const nextLiked = !isLiked;
    const previousCount = likesCount;
    const previousLiked = isLiked;

    setIsLiked(nextLiked);
    setLikesCount(previousCount + (nextLiked ? 1 : -1));

    startTransition(async () => {
      const result = await toggleLike({ postId, liked: nextLiked });
      if ('error' in result) {
        setIsLiked(previousLiked);
        setLikesCount(previousCount);
        toast.error('Could not update your like');
        return;
      }
      if (result.data) {
        setIsLiked(result.data.isLiked);
        setLikesCount(result.data.likesCount);
      }
    });
  }

  function handleCommentClick() {
    document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <EngagementBar
      likesCount={likesCount}
      commentsCount={commentsCount}
      isLiked={isLiked}
      isBookmarked={false}
      onLikeClick={handleLikeClick}
      onCommentClick={handleCommentClick}
      size="lg"
    />
  );
}
