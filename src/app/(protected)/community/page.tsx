import { requireAuth } from '@/lib/auth';
import { getFeedPosts } from '@/server/queries/feed';
import { parseFeedFilters } from '@/lib/validators/post';
import { FeedFilterTabs } from '@/components/feed/feed-filter-tabs';
import { FeedStageFilter } from '@/components/feed/feed-stage-filter';
import { FeedList } from '@/components/feed/feed-list';

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; stage?: string; sort?: string }>;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const filters = parseFeedFilters(params);
  const firstPage = await getFeedPosts(user.id, { cursor: null, ...filters });

  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-col gap-4 p-4">
      <div className="flex flex-col gap-3">
        <FeedFilterTabs filters={filters} />
        <FeedStageFilter filters={filters} />
      </div>

      {firstPage.items.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No posts here yet — try a different filter, or be the first to share something.
        </p>
      ) : (
        <FeedList filters={filters} initialPage={firstPage} />
      )}
    </main>
  );
}
