import { cache } from 'react';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';

const getOnboardingStatus = cache(async (userId: string) => {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: { pregnancyStage: true },
  });

  return { isOnboarded: row !== null && row.pregnancyStage !== null };
});

export async function requireOnboarded(userId: string) {
  const { isOnboarded } = await getOnboardingStatus(userId);
  if (!isOnboarded) {
    redirect('/onboarding');
  }
}

export async function requireNotOnboarded(userId: string) {
  const { isOnboarded } = await getOnboardingStatus(userId);
  if (isOnboarded) {
    redirect('/community');
  }
}
