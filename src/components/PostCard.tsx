'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { JourneyBadge } from '@/components/JourneyBadge';
import { EngagementBar } from '@/components/EngagementBar';
import { POST_CATEGORY_STYLES, POST_CATEGORY_LABELS } from '@/components/post-form/category-picker';
import { initials } from '@/lib/utils';
import type { PregnancyStage } from '@/lib/validators/profile';
import type { PostCategory } from '@/lib/validators/post';

export type PostCardPost = {
  id: string;
  title: string;
  contentText: string;
  category: PostCategory;
  imageUrls: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: Date;
  author: {
    displayAlias: string;
    image: string | null;
    pregnancyStage: PregnancyStage | null;
  };
};

export function PostCard({
  post,
  isLiked,
  isBookmarked,
  onLikeClick,
  onBookmarkClick,
}: {
  post: PostCardPost;
  isLiked: boolean;
  isBookmarked: boolean;
  onLikeClick?: () => void;
  onBookmarkClick?: () => void;
}) {
  const router = useRouter();
  const categoryStyle = POST_CATEGORY_STYLES[post.category];
  const firstImage = post.imageUrls[0];
  const extraImageCount = post.imageUrls.length - 1;

  return (
    <article
      role="link"
      tabIndex={0}
      onClick={() => router.push(`/community/${post.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') router.push(`/community/${post.id}`);
      }}
      className="cursor-pointer rounded-xl border border-border bg-card p-6 transition-colors hover:border-border-strong"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarImage src={post.author.image ?? undefined} alt={post.author.displayAlias} />
            <AvatarFallback>{initials(post.author.displayAlias)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-foreground">{post.author.displayAlias}</span>
            {post.author.pregnancyStage && (
              <JourneyBadge pregnancyStage={post.author.pregnancyStage} className="w-fit" />
            )}
          </div>
        </div>
        <span
          className="shrink-0 rounded-lg px-3 py-1 text-xs font-bold"
          style={{ backgroundColor: categoryStyle.bg, color: categoryStyle.text }}
        >
          {POST_CATEGORY_LABELS[post.category].toUpperCase()}
        </span>
      </div>

      <h2 className="mb-2 text-base font-semibold leading-snug text-foreground">{post.title}</h2>
      <p className="mb-4 line-clamp-3 text-sm text-muted-foreground">{post.contentText}</p>

      {firstImage && (
        <div className="relative mb-4 h-[180px] w-full overflow-hidden rounded-lg bg-muted">
          <Image
            src={firstImage}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 680px"
            className="object-cover"
          />
          {extraImageCount > 0 && (
            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-white">
              +{extraImageCount} more photo{extraImageCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      <EngagementBar
        likesCount={post.likesCount}
        commentsCount={post.commentsCount}
        isLiked={isLiked}
        isBookmarked={isBookmarked}
        onLikeClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onLikeClick?.();
        }}
        onBookmarkClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onBookmarkClick?.();
        }}
      />

      <p className="mt-3 text-xs text-muted-foreground">
        {formatDistanceToNow(post.createdAt, { addSuffix: true })}
      </p>
    </article>
  );
}
