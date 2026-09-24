'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { EngagementBar } from '@/components/EngagementBar';
import { toggleLike } from '@/server/actions/like';
import { toggleBookmark } from '@/server/actions/bookmark';

export function PostEngagementBar({
  postId,
  initialLikesCount,
  initialIsLiked,
  initialIsBookmarked,
  commentsCount,
}: {
  postId: string;
  initialLikesCount: number;
  initialIsLiked: boolean;
  initialIsBookmarked: boolean;
  commentsCount: number;
}) {
  const [likesCount, setLikesCount] = useState(initialLikesCount);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isLikePending, startLikeTransition] = useTransition();
  const [isBookmarkPending, startBookmarkTransition] = useTransition();

  function handleLikeClick() {
    if (isLikePending) return;

    const nextLiked = !isLiked;
    const previousCount = likesCount;
    const previousLiked = isLiked;

    setIsLiked(nextLiked);
    setLikesCount(previousCount + (nextLiked ? 1 : -1));

    startLikeTransition(async () => {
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

  function handleBookmarkClick() {
    if (isBookmarkPending) return;

    const nextBookmarked = !isBookmarked;
    const previousBookmarked = isBookmarked;

    setIsBookmarked(nextBookmarked);

    startBookmarkTransition(async () => {
      const result = await toggleBookmark({ postId, bookmarked: nextBookmarked });
      if ('error' in result) {
        setIsBookmarked(previousBookmarked);
        toast.error('Could not update your bookmark');
        return;
      }
      if (result.data) {
        setIsBookmarked(result.data.isBookmarked);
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
      isBookmarked={isBookmarked}
      onLikeClick={handleLikeClick}
      onBookmarkClick={handleBookmarkClick}
      onCommentClick={handleCommentClick}
      size="lg"
    />
  );
}
