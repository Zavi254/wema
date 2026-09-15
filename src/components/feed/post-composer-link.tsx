import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { initials } from '@/lib/utils';
import type { SidebarUser } from '@/server/queries/profile';

export function PostComposerLink({ user }: { user: SidebarUser }) {
  return (
    <Link
      href="/community/new"
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-border-strong"
    >
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarImage src={user.image ?? undefined} alt={user.displayAlias} />
        <AvatarFallback>{initials(user.displayAlias)}</AvatarFallback>
      </Avatar>
      <span className="flex-1 rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-muted-foreground">
        Share something with the community...
      </span>
    </Link>
  );
}
