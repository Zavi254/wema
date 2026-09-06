'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { treeifyError } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  completeOnboardingSchema,
  profileFormSchema,
  updatePrivacySchema,
  AVATAR_PATH_PREFIX,
} from '@/lib/validators/profile';

// Shared by completeOnboarding() and updateProfile() — a submitted
// avatarUrl must actually live under this user's own key prefix (the
// server-generated `avatars/${user.id}/${uuid}.ext` shape from
// /api/upload/signed-url), not just be a well-formed URL. Returns an
// error string on failure, null on success (or a null avatarUrl, which
// both callers treat separately).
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

// Distinct from completeOnboarding(): that action's `image` write is
// conditional (`...(data.avatarUrl !== null && { image: data.avatarUrl })`)
// specifically to avoid wiping a Google OAuth user's existing picture when
// they skip the upload step during first-time onboarding. Here, a null
// avatarUrl means something different — the user already had a photo and
// explicitly clicked "Remove photo" (see profile-form/step-one.tsx) — so
// the write must be unconditional or removal could never actually persist.
// Verified live: upload → save → persists; remove → save → reverts to the
// initials fallback, not the old photo.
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

  await db.user.update({
    where: { id: user.id },
    data: {
      name: data.name,
      bio: data.bio || null,
      image: data.avatarUrl,
      pregnancyStage: data.pregnancyStage,
      dueDate: data.dueDate ? new Date(`${data.dueDate}T00:00:00Z`) : null,
      treatmentType: data.treatmentType,
      location: data.location || null,
      interests: data.interests,
    },
  });

  revalidatePath(`/profile/${user.id}`);
  redirect(`/profile/${user.id}`);
}

// Saves independently of updateProfile() (S3-13) — a privacy toggle that
// only persists when the whole edit form's other validation also passes
// (name filled, stage selected, 3+ interests) would be a real trust bug
// for an audience often using this flag to conceal pregnancy/fertility
// status. No redirect — the toggle stays on /profile/edit after saving.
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
