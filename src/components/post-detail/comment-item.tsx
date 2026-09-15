import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { JourneyBadge } from '@/components/JourneyBadge';
import { Button } from '@/components/ui/button';
import { CommentForm } from '@/components/post-detail/comment-form';
import { initials } from '@/lib/utils';
import type { CommentThread } from '@/server/queries/comment';

function CommentAuthorRow({
  author,
  createdAt,
  size = 'default',
}: {
  author: CommentThread['author'];
  createdAt: Date;
  size?: 'default' | 'sm';
}) {
  return (
    <div className="flex items-center gap-2">
      <Avatar size={size}>
        <AvatarImage src={author.image ?? undefined} alt={author.displayAlias} />
        <AvatarFallback>{initials(author.displayAlias)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{author.displayAlias}</span>
          {author.pregnancyStage && <JourneyBadge pregnancyStage={author.pregnancyStage} />}
        </div>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(createdAt, { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}

export function CommentItem({
  comment,
  postId,
  viewer,
  isReplying,
  onReplyClick,
  onReplyCancel,
  onReplySuccess,
}: {
  comment: CommentThread;
  postId: string;
  viewer: { displayAlias: string; image: string | null };
  isReplying: boolean;
  onReplyClick: () => void;
  onReplyCancel: () => void;
  onReplySuccess: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <CommentAuthorRow author={comment.author} createdAt={comment.createdAt} />
      <p className="pl-10 text-sm text-foreground">{comment.content}</p>
      <div className="pl-10">
        <Button type="button" variant="ghost" size="sm" className="h-auto p-0 text-xs" onClick={onReplyClick}>
          Reply
        </Button>
      </div>

      {isReplying && (
        <div className="ml-10 border-l pl-4" style={{ borderColor: '#FCA5A5' }}>
          <CommentForm
            postId={postId}
            parentId={comment.id}
            viewer={viewer}
            autoFocus
            placeholder="Write a reply..."
            onCancel={onReplyCancel}
            onSuccess={onReplySuccess}
          />
        </div>
      )}

      {comment.replies.length > 0 && (
        <div className="ml-10 flex flex-col gap-4 border-l pl-4" style={{ borderColor: '#FCA5A5' }}>
          {comment.replies.map((reply) => (
            <div key={reply.id} className="flex flex-col gap-2">
              <CommentAuthorRow author={reply.author} createdAt={reply.createdAt} size="sm" />
              <p className="pl-8 text-sm text-foreground">{reply.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
