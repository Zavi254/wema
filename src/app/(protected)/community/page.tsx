import { requireAuth } from '@/lib/auth';
import { getFeedPosts } from '@/server/queries/feed';
import { getSidebarUser } from '@/server/queries/profile';
import { parseFeedFilters } from '@/lib/validators/post';
import { PostComposerLink } from '@/components/feed/post-composer-link';
import { FeedFilterTabs } from '@/components/feed/feed-filter-tabs';
import { FeedStageFilter } from '@/components/feed/feed-stage-filter';
import { FeedSortToggle } from '@/components/feed/feed-sort-toggle';
import { FeedList } from '@/components/feed/feed-list';

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; stage?: string; sort?: string }>;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const filters = parseFeedFilters(params);
  const [firstPage, sidebarUser] = await Promise.all([
    getFeedPosts(user.id, { cursor: null, ...filters }),
    getSidebarUser(user.id),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-col gap-4 p-4">
      <PostComposerLink user={sidebarUser} />

      <div className="flex flex-col gap-3">
        <FeedFilterTabs filters={filters} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FeedStageFilter filters={filters} />
          <FeedSortToggle filters={filters} />
        </div>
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
