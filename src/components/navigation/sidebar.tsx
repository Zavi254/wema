import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar';
import { NavLinks } from './nav-links';
import { MiniProfileLink } from './mini-profile-link';
import type { SidebarUser } from '@/server/queries/profile';

export function AppSidebar({ userId, user }: { userId: string; user: SidebarUser }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:justify-center">
          <span className="text-xl font-bold text-primary group-data-[collapsible=icon]:hidden">
            MamaCircle
          </span>
        </div>

        <MiniProfileLink userId={userId} user={user} />
      </SidebarHeader>

      <SidebarContent>
        <NavLinks />
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
