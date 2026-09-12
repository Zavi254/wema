'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { treeifyError } from 'zod';
import { Prisma } from '@/generated/prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  completeOnboardingSchema,
  profileFormSchema,
  updatePrivacySchema,
  AVATAR_PATH_PREFIX,
} from '@/lib/validators/profile';

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

function assertOwnAvatarUrl(avatarUrl: string, userId: string): string | null {
  const expectedPrefix = `${process.env.DO_SPACES_CDN_URL}/${AVATAR_PATH_PREFIX}${userId}/`;
  if (!avatarUrl.startsWith(expectedPrefix)) {
    return 'Invalid avatar URL';
  }
  return null;
}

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
    const avatarError = assertOwnAvatarUrl(data.avatarUrl, user.id);
    if (avatarError) return { error: avatarError };
  }

  let result;
  try {
    result = await db.user.updateMany({
      where: { id: user.id, pregnancyStage: null },
      data: {
        name: data.name,
        displayAlias: data.displayAlias,
        displayAliasLower: data.displayAlias.toLowerCase(),
        bio: data.bio || null,
        ...(data.avatarUrl !== null && { image: data.avatarUrl }),
        pregnancyStage: data.pregnancyStage,
        dueDate: data.dueDate ? new Date(`${data.dueDate}T00:00:00Z`) : null,
        treatmentType: data.treatmentType,
        location: data.location || null,
        interests: data.interests,
      },
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return { error: 'That display name is already taken — please choose another' };
    }
    throw err;
  }

  if (result.count === 0) {
    return { error: 'already_onboarded' };
  }

  revalidatePath('/community');
  redirect('/community');
}

export async function updateProfile(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = profileFormSchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  const data = parsed.data;

  if (data.avatarUrl !== null) {
    const avatarError = assertOwnAvatarUrl(data.avatarUrl, user.id);
    if (avatarError) return { error: avatarError };
  }

  try {
    await db.user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        displayAlias: data.displayAlias,
        displayAliasLower: data.displayAlias.toLowerCase(),
        bio: data.bio || null,
        image: data.avatarUrl,
        pregnancyStage: data.pregnancyStage,
        dueDate: data.dueDate ? new Date(`${data.dueDate}T00:00:00Z`) : null,
        treatmentType: data.treatmentType,
        location: data.location || null,
        interests: data.interests,
      },
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return { error: 'That display name is already taken — please choose another' };
    }
    throw err;
  }

  revalidatePath(`/profile/${user.id}`);
  redirect(`/profile/${user.id}`);
}

export async function updatePrivacy(input: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const parsed = updatePrivacySchema.safeParse(input);
  if (!parsed.success) {
    return { error: treeifyError(parsed.error) };
  }

  await db.user.update({
    where: { id: user.id },
    data: { isPrivate: parsed.data.isPrivate },
  });

  revalidatePath(`/profile/${user.id}`);
  return { data: { isPrivate: parsed.data.isPrivate } };
}
