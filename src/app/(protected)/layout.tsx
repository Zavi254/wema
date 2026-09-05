import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  const row = await db.user.findUnique({
    where: { id: user.id },
    select: { pregnancyStage: true, role: true },
  });

  // Fail closed: a missing row (shouldn't happen for a valid session, but
  // never render protected content on an unexpected state) is treated the
  // same as an incomplete profile.
  if (!row || row.pregnancyStage === null) {
    redirect('/onboarding');
  }

  return <>{children}</>;
}