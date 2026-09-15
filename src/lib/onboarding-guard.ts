import { cache } from 'react';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { isPregnancyStage, type PregnancyStage } from '@/lib/validators/profile';

const getOnboardingStatus = cache(async (userId: string) => {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: { pregnancyStage: true },
  });

  const rawStage = row?.pregnancyStage ?? null;
  const pregnancyStage = isPregnancyStage(rawStage) ? rawStage : null;

  return { isOnboarded: row !== null && pregnancyStage !== null, pregnancyStage };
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

export async function getAuthorStage(userId: string): Promise<PregnancyStage | null> {
  const { pregnancyStage } = await getOnboardingStatus(userId);
  return pregnancyStage;
}
