import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { getOwnProfileForEdit } from '@/server/queries/profile';
import { ProfileEditForm } from './profile-edit-form';

export default async function ProfileEditPage() {
  const user = await requireAuth();
  const profile = await getOwnProfileForEdit(user.id);

  if (!profile) {
    redirect('/community');
  }

  return (
    <ProfileEditForm
      initialState={{
        name: profile.name,
        displayAlias: profile.displayAlias,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        pregnancyStage: profile.pregnancyStage,
        dueDate: profile.dueDate,
        treatmentType: profile.treatmentType,
        location: profile.location,
        interests: profile.interests,
      }}
      initialIsPrivate={profile.isPrivate}
    />
  );
}
