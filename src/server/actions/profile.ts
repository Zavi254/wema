'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { treeifyError } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { completeOnboardingSchema, AVATAR_PATH_PREFIX } from '@/lib/validators/profile';

export async function completeOnboarding(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = completeOnboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const data = parsed.data;

  if (data.avatarUrl !== null) {
    const avatarHost = new URL(data.avatarUrl).hostname;
    const cdnHost = new URL(process.env.DO_SPACES_CDN_URL!).hostname;
    const expectedPathPrefix = `${AVATAR_PATH_PREFIX}${user.id}/`;
    const avatarPath = new URL(data.avatarUrl).pathname.replace(/^\//, '');

    if (avatarHost !== cdnHost || !avatarPath.startsWith(expectedPathPrefix)) {
      return { error: 'Invalid avatar URL' };
    }
  }

  const result = await db.user.updateMany({
    where: { id: user.id, pregnancyStage: null },
    data: {
      name: data.name,
      bio: data.bio || null,
      ...(data.avatarUrl !== null && { image: data.avatarUrl }),
      pregnancyStage: data.pregnancyStage,
      dueDate: data.dueDate ? new Date(`${data.dueDate}T00:00:00Z`) : null,
      treatmentType: data.treatmentType,
      location: data.location || null,
      interests: data.interests,
    },
  });

  if (result.count === 0) {
    return { error: 'already_onboarded' };
  }

  revalidatePath('/community');
  redirect('/community');
}
