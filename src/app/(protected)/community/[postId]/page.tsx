import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { ChevronLeft } from 'lucide-react';
import { requireAuth } from '@/lib/auth';
import { getPostById } from '@/server/queries/post';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { JourneyBadge } from '@/components/JourneyBadge';
import { POST_CATEGORY_STYLES, POST_CATEGORY_LABELS } from '@/components/post-form/category-picker';
import { MedicalDisclaimer } from '@/components/MedicalDisclaimer';
import { PostContentViewer } from '@/components/post-detail/post-content-viewer';
import { PostImageGallery } from '@/components/post-detail/post-image-gallery';
import { PostEngagementBar } from '@/components/post-detail/post-engagement-bar';
import { PostAuthorMenu } from '@/components/post-detail/post-author-menu';
import { CommentSection } from '@/components/post-detail/comment-section';
import { initials } from '@/lib/utils';

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const user = await requireAuth();
  const { postId } = await params;
  const post = await getPostById(postId, user.id);

  if (!post) notFound();

  const categoryStyle = POST_CATEGORY_STYLES[post.category];
  const isOwner = post.authorId === user.id;
  const wasEditedAfterEngagement = post.commentsCount > 0 && post.updatedAt > post.createdAt;

  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-col gap-4 p-4">
      <Link
        href="/community"
        className="flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft size={16} />
        Back to feed
      </Link>

      <MedicalDisclaimer />

      <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-3">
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
          <div className="flex shrink-0 items-center gap-2">
            <span
              className="rounded-lg px-3 py-1 text-xs font-bold"
              style={{ backgroundColor: categoryStyle.bg, color: categoryStyle.text }}
            >
              {POST_CATEGORY_LABELS[post.category].toUpperCase()}
            </span>
            {isOwner && <PostAuthorMenu postId={post.id} />}
          </div>
        </div>

        <h1 className="text-xl font-semibold leading-snug text-foreground">{post.title}</h1>

        <PostContentViewer content={post.content} />

        <PostImageGallery imageUrls={post.imageUrls} />

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-muted px-3 py-1 text-xs text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <PostEngagementBar
          postId={post.id}
          initialLikesCount={post.likesCount}
          initialIsLiked={post.isLiked}
          initialIsBookmarked={post.isBookmarked}
          commentsCount={post.commentsCount}
        />

        <p className="text-xs text-muted-foreground">
          {formatDistanceToNow(post.createdAt, { addSuffix: true })}
          {wasEditedAfterEngagement && ` · Edited ${formatDistanceToNow(post.updatedAt, { addSuffix: true })}`}
        </p>
      </article>

      <CommentSection postId={post.id} commentsCount={post.commentsCount} viewerId={user.id} />
    </main>
  );
}
