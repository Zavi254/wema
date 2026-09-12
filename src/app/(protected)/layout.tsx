import { requireAuth } from '@/lib/auth';
import { requireOnboarded } from '@/lib/onboarding-guard';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();
  await requireOnboarded(user.id);

  return <>{children}</>;
}