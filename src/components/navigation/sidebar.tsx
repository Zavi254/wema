import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { JourneyBadge } from '@/components/JourneyBadge';
import { NavLinks } from './nav-links';
import type { SidebarUser } from '@/server/queries/profile';

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function Sidebar({ userId, user }: { userId: string; user: SidebarUser }) {
  return (
    <aside className="hidden w-[280px] shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
      <div className="p-6">
        <span className="text-xl font-bold text-primary">MamaCircle</span>
      </div>

      <Link
        href={`/profile/${userId}`}
        className="mx-3 mb-4 flex items-center gap-3 rounded-md px-3 py-2 hover:bg-secondary"
      >
        <Avatar className="h-9 w-9">
          <AvatarImage src={user.image ?? undefined} alt={user.displayAlias} />
          <AvatarFallback className="bg-card">{initials(user.displayAlias)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-sm font-semibold text-foreground">
            {user.displayAlias}
          </span>
          {user.pregnancyStage && (
            <JourneyBadge pregnancyStage={user.pregnancyStage} className="w-fit px-2 py-0 text-[10px]" />
          )}
        </div>
      </Link>

      <NavLinks />
    </aside>
  );
}
