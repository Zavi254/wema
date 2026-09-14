import { requireAuth } from '@/lib/auth';
import { getFeedPosts } from '@/server/queries/feed';
import { FeedList } from '@/components/feed/feed-list';

export default async function CommunityPage() {
  const user = await requireAuth();
  const firstPage = await getFeedPosts(user.id, null);

  return (
    <main className="mx-auto w-full max-w-[680px] p-4">
      {firstPage.items.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No posts yet — be the first to share something.
        </p>
      ) : (
        <FeedList initialPage={firstPage} />
      )}
    </main>
  );
}
