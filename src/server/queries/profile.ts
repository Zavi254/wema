import { cache } from 'react';
import { db } from '@/lib/db';
import {
  PREGNANCY_STAGES,
  type Interest,
  type PregnancyStage,
  type TreatmentType,
} from '@/lib/validators/profile';

export type FullProfile = {
  id: string;
  displayAlias: string;
  image: string | null;
  bio: string | null;
  pregnancyStage: PregnancyStage;
  dueDate: Date | null;
  location: string | null;
  interests: Interest[];
  createdAt: Date;
  postCount: number;
  commentCount: number;
};

export type LimitedProfile = {
  id: string;
  displayAlias: string;
  image: string | null;
  createdAt: Date;
};

export type ProfileForViewer =
  | { view: 'full'; isOwner: boolean; profile: FullProfile }
  | { view: 'limited'; profile: LimitedProfile }
  | null;

function isPregnancyStage(value: string | null): value is PregnancyStage {
  return value !== null && (PREGNANCY_STAGES as readonly string[]).includes(value);
}

export type OwnProfileForEdit = {
  name: string;
  displayAlias: string;
  bio: string;
  avatarUrl: string | null;
  pregnancyStage: PregnancyStage | null;
  dueDate: string | null;
  treatmentType: TreatmentType | null;
  location: string;
  interests: Interest[];
  isPrivate: boolean;
};

export type SidebarUser = {
  displayAlias: string;
  image: string | null;
  pregnancyStage: PregnancyStage | null;
};

export const getSidebarUser = cache(async (userId: string): Promise<SidebarUser> => {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: { displayAlias: true, image: true, pregnancyStage: true },
  });

  const rawStage = row?.pregnancyStage ?? null;

  return {
    displayAlias: row?.displayAlias ?? 'Member',
    image: row?.image ?? null,
    pregnancyStage: isPregnancyStage(rawStage) ? rawStage : null,
  };
});

export async function getOwnProfileForEdit(userId: string): Promise<OwnProfileForEdit | null> {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      displayAlias: true,
      bio: true,
      image: true,
      pregnancyStage: true,
      dueDate: true,
      treatmentType: true,
      location: true,
      interests: true,
      isPrivate: true,
      isDeleted: true,
    },
  });

  if (!row || row.isDeleted) return null;

  return {
    name: row.name,
    displayAlias: row.displayAlias ?? '',
    bio: row.bio ?? '',
    avatarUrl: row.image,
    pregnancyStage: isPregnancyStage(row.pregnancyStage) ? row.pregnancyStage : null,
    dueDate: row.dueDate ? row.dueDate.toISOString().slice(0, 10) : null,
    treatmentType: row.treatmentType as TreatmentType | null,
    location: row.location ?? '',
    interests: row.interests as Interest[],
    isPrivate: row.isPrivate,
  };
}

export async function getProfileForViewer(
  userId: string,
  viewerId: string | null,
): Promise<ProfileForViewer> {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      displayAlias: true,
      image: true,
      bio: true,
      pregnancyStage: true,
      dueDate: true,
      location: true,
      interests: true,
      isPrivate: true,
      isDeleted: true,
      createdAt: true,
      _count: { select: { posts: true, comments: true } },
    },
  });

  if (!row || row.isDeleted) return null;

  const isOwner = viewerId !== null && viewerId === row.id;
  const displayAlias = row.displayAlias ?? 'Member';

  if (!isOwner && row.isPrivate) {
    return {
      view: 'limited',
      profile: {
        id: row.id,
        displayAlias,
        image: row.image,
        createdAt: row.createdAt,
      },
    };
  }

  if (!isPregnancyStage(row.pregnancyStage)) return null;

  return {
    view: 'full',
    isOwner,
    profile: {
      id: row.id,
      displayAlias,
      image: row.image,
      bio: row.bio,
      pregnancyStage: row.pregnancyStage,
      dueDate: row.dueDate,
      location: row.location,
      interests: row.interests as Interest[],
      createdAt: row.createdAt,
      postCount: row._count.posts,
      commentCount: row._count.comments,
    },
  };
}
