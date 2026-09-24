import { Skeleton } from '@/components/ui/skeleton';
import { PostCardSkeleton } from '@/components/feed/post-card-skeleton';

export default function CommunityLoading() {
  return (
    <main className="mx-auto flex w-full max-w-[680px] flex-col gap-4 p-4">
      <div className="flex gap-2">
        <Skeleton className="h-9 w-16 rounded-full" />
        <Skeleton className="h-9 w-24 rounded-full" />
        <Skeleton className="h-9 w-28 rounded-full" />
        <Skeleton className="h-9 w-16 rounded-full" />
        <Skeleton className="h-9 w-20 rounded-full" />
      </div>

      {[0, 1, 2].map((i) => (
        <PostCardSkeleton key={i} />
      ))}
    </main>
  );
}
