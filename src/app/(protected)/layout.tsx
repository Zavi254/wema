import { cookies } from 'next/headers';
import { requireAuth } from '@/lib/auth';
import { requireOnboarded } from '@/lib/onboarding-guard';
import { getSidebarUser } from '@/server/queries/profile';
import { AppSidebar } from '@/components/navigation/sidebar';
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
      <SidebarInset>
        <div className="flex h-12 items-center border-b border-border px-4">
          <SidebarTrigger />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
