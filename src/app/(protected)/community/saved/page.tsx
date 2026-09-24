import { requireAuth } from '@/lib/auth';
import { getSavedPosts } from '@/server/queries/saved';
import { SavedPostsList } from '@/components/saved/saved-posts-list';

export default async function SavedPostsPage() {
  const user = await requireAuth();
  const firstPage = await getSavedPosts(user.id, null);

  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-col gap-4 p-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">Saved Posts</h1>
        <p className="text-sm text-muted-foreground">
          Posts you&apos;ve saved to come back to when you have time.
        </p>
      </div>

      <SavedPostsList initialPage={firstPage} />
    </main>
  );
}
