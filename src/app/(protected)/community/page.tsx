import { requireAuth } from '@/lib/auth';
import { getFeedPosts } from '@/server/queries/feed';
import { PostCard } from '@/components/PostCard';

export default async function CommunityPage() {
  const user = await requireAuth();
  const feedPosts = await getFeedPosts(user.id);

  return (
    <main className="mx-auto w-full max-w-[680px] p-4">
      {feedPosts.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No posts yet — be the first to share something.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {feedPosts.map(({ post, isLiked, isBookmarked }) => (
            <PostCard key={post.id} post={post} isLiked={isLiked} isBookmarked={isBookmarked} />
          ))}
        </div>
      )}
    </main>
  );
}
