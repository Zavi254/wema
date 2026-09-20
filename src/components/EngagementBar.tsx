'use client';

import { Heart, MessageCircle, Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EngagementBar({
  likesCount,
  commentsCount,
  isLiked,
  isBookmarked,
  onLikeClick,
  onBookmarkClick,
  onCommentClick,
  size = 'default',
}: {
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  onLikeClick?: (e: React.MouseEvent) => void;
  onBookmarkClick?: (e: React.MouseEvent) => void;
  onCommentClick?: (e: React.MouseEvent) => void;
  size?: 'default' | 'lg';
}) {
  const iconSize = size === 'lg' ? 20 : 18;
  const hitSlop = size === 'lg' ? 'p-2 -m-2' : '';

  return (
    <div className="flex items-center justify-between border-t border-border pt-3">
      <div className="flex items-center gap-6">
        <button
          type="button"
          aria-pressed={isLiked}
          aria-label={isLiked ? 'Unlike post' : 'Like post'}
          onClick={onLikeClick}
          className={cn(
            'flex items-center gap-2 text-sm font-semibold',
            hitSlop,
            isLiked ? 'text-primary' : 'text-muted-foreground hover:text-primary',
          )}
        >
          <Heart size={iconSize} className={isLiked ? 'fill-primary' : undefined} />
          {likesCount}
        </button>
        {onCommentClick ? (
          <button
            type="button"
            onClick={onCommentClick}
            className={cn(
              'flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary',
              hitSlop,
            )}
          >
            <MessageCircle size={iconSize} />
            {commentsCount}
          </button>
        ) : (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageCircle size={iconSize} />
            {commentsCount}
          </span>
        )}
      </div>
      <button
        type="button"
        aria-pressed={isBookmarked}
        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
        onClick={onBookmarkClick}
        className={cn(hitSlop, isBookmarked ? 'text-primary' : 'text-muted-foreground hover:text-primary')}
      >
        <Bookmark size={iconSize} className={isBookmarked ? 'fill-primary' : undefined} />
      </button>
    </div>
  );
}
