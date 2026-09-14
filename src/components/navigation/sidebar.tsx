import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { JourneyBadge } from '@/components/JourneyBadge';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar';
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

export function AppSidebar({ userId, user }: { userId: string; user: SidebarUser }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:justify-center">
          <span className="text-xl font-bold text-primary group-data-[collapsible=icon]:hidden">
            MamaCircle
          </span>
        </div>

        <Link
          href={`/profile/${userId}`}
          className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-sidebar-accent group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0"
        >
          <Avatar className="h-9 w-9 shrink-0 group-data-[collapsible=icon]:size-8">
            <AvatarImage src={user.image ?? undefined} alt={user.displayAlias} />
            <AvatarFallback className="bg-card">{initials(user.displayAlias)}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1 group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold text-foreground">
              {user.displayAlias}
            </span>
            {user.pregnancyStage && (
              <JourneyBadge
                pregnancyStage={user.pregnancyStage}
                className="w-fit px-2 py-0 text-[10px]"
              />
            )}
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <NavLinks />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
