import { requireAuth } from '@/lib/auth';
import { getFeedPosts } from '@/server/queries/feed';
import { getSidebarUser } from '@/server/queries/profile';
import { parseFeedFilters } from '@/lib/validators/post';
import { PostComposerLink } from '@/components/feed/post-composer-link';
import { FeedFilterTabs } from '@/components/feed/feed-filter-tabs';
import { FeedStageFilter } from '@/components/feed/feed-stage-filter';
import { FeedSortToggle } from '@/components/feed/feed-sort-toggle';
import { FeedSearchAndList } from '@/components/feed/feed-search-and-list';

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; stage?: string; sort?: string; q?: string }>;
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

      <FeedSearchAndList
        initialFilters={filters}
        initialPage={firstPage}
        filtersSlot={
          <>
            <FeedFilterTabs filters={filters} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FeedStageFilter filters={filters} />
              <FeedSortToggle filters={filters} />
            </div>
          </>
        }
      />
    </main>
  );
}
