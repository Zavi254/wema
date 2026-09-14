import { cookies } from 'next/headers';
import { requireAuth } from '@/lib/auth';
import { requireOnboarded } from '@/lib/onboarding-guard';
import { getSidebarUser } from '@/server/queries/profile';
import { AppSidebar } from '@/components/navigation/sidebar';
import { MobileTopBar, MobileTabBar } from '@/components/navigation/mobile-nav';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();
  await requireOnboarded(user.id);
  const sidebarUser = await getSidebarUser(user.id);

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false';

  return (
    <SidebarProvider defaultOpen={defaultOpen} style={{ '--sidebar-width': '280px' } as React.CSSProperties}>
      <AppSidebar userId={user.id} user={sidebarUser} />
      <SidebarInset className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <MobileTopBar />
        <div className="hidden h-12 items-center border-b border-border px-4 md:flex">
          <SidebarTrigger />
        </div>
        {children}
        <MobileTabBar />
      </SidebarInset>
    </SidebarProvider>
  );
}
