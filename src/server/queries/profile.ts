import { db } from '@/lib/db';
import {
  PREGNANCY_STAGES,
  type Interest,
  type PregnancyStage,
  type TreatmentType,
} from '@/lib/validators/profile';

export type FullProfile = {
  id: string;
  name: string;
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
  name: string;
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
  bio: string;
  avatarUrl: string | null;
  pregnancyStage: PregnancyStage | null;
  dueDate: string | null;
  treatmentType: TreatmentType | null;
  location: string;
  interests: Interest[];
  isPrivate: boolean;
};

/**
 * Deliberately separate from getProfileForViewer(), which is scoped to
 * VIEWING (privacy-branching, never exposes treatmentType). This query is
 * only ever called with the authenticated user's own id — /profile/edit
 * needs strictly more data than any viewer (including the owner's own
 * viewer-view) is shown, so it doesn't belong on that shared function.
 */
export async function getOwnProfileForEdit(userId: string): Promise<OwnProfileForEdit | null> {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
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

/**
 * The single place `isPrivate` is interpreted anywhere in the codebase —
 * per DECISIONS.md's Sprint 3 board review. A limited view returns ONLY
 * name/image/createdAt, deliberately excluding pregnancyStage (no
 * JourneyBadge) — the concealed data is exactly what isPrivate exists to
 * protect, so showing a badge here would defeat the whole feature.
 *
 * Pure function of its arguments (no internal getCurrentUser() call) so
 * it stays reusable from /members (S5-08) and independently unit-testable
 * (S10-13) without ambient session coupling.
 */
export async function getProfileForViewer(
  userId: string,
  viewerId: string | null,
): Promise<ProfileForViewer> {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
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

  if (!isOwner && row.isPrivate) {
    return {
      view: 'limited',
      profile: {
        id: row.id,
        name: row.name,
        image: row.image,
        createdAt: row.createdAt,
      },
    };
  }

  // A pregnancyStage that fails the enum check means either an incomplete
  // profile or corrupted data (the column has no DB-level constraint —
  // see docs/S3-06.md). Never fabricate a stage in either case: treat the
  // profile as not viewable, same as missing/deleted, rather than
  // guessing at a fact about someone's pregnancy/fertility status.
  if (!isPregnancyStage(row.pregnancyStage)) return null;

  return {
    view: 'full',
    isOwner,
    profile: {
      id: row.id,
      name: row.name,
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
