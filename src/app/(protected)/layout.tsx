import { requireAuth } from '@/lib/auth';
import { requireOnboarded } from '@/lib/onboarding-guard';
import { getSidebarUser } from '@/server/queries/profile';
import { Sidebar } from '@/components/navigation/sidebar';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();
  await requireOnboarded(user.id);
  const sidebarUser = await getSidebarUser(user.id);

  return (
    <div className="flex min-h-screen">
      <Sidebar userId={user.id} user={sidebarUser} />
      <main className="flex-1">{children}</main>
    </div>
  );
}