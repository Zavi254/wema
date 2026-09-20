import { getCommentsForPost } from '@/server/queries/comment';
import { getSidebarUser } from '@/server/queries/profile';
import { NewCommentForm } from '@/components/post-detail/new-comment-form';
import { CommentList } from '@/components/post-detail/comment-list';

export async function CommentSection({
  postId,
  commentsCount,
  viewerId,
}: {
  postId: string;
  commentsCount: number;
  viewerId: string;
}) {
  const [comments, viewer] = await Promise.all([
    getCommentsForPost(postId),
    getSidebarUser(viewerId),
  ]);

  return (
    <section id="comments" className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Comments ({commentsCount})</h2>
      <NewCommentForm postId={postId} viewer={viewer} />
      <CommentList comments={comments} postId={postId} viewer={viewer} />
    </section>
  );
}
