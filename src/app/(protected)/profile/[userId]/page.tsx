import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { JourneyBadge } from '@/components/JourneyBadge';
import { JourneyStageWidget } from '@/components/JourneyStageWidget';
import { getCurrentUser } from '@/lib/auth';
import { getProfileForViewer } from '@/server/queries/profile';

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function memberSince(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const viewer = await getCurrentUser();
  const result = await getProfileForViewer(userId, viewer?.id ?? null);

  if (result === null) {
    notFound();
  }

  if (result.view === 'limited') {
    const { profile } = result;
    return (
      <main className="mx-auto max-w-[680px] p-4">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
          <Avatar className="h-24 w-24">
            <AvatarImage src={profile.image ?? undefined} alt={profile.displayAlias} />
            <AvatarFallback className="text-2xl">{initials(profile.displayAlias)}</AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-semibold text-foreground">{profile.displayAlias}</h1>
          <p className="text-xs text-muted-foreground">
            Member since {memberSince(profile.createdAt)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            This member keeps their journey private.
          </p>
        </div>
      </main>
    );
  }

  const { profile, isOwner } = result;

  return (
    <main className="mx-auto max-w-[680px] p-4">
      <div className="rounded-xl border border-border bg-card p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.image ?? undefined} alt={profile.displayAlias} />
              <AvatarFallback className="text-2xl">{initials(profile.displayAlias)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-semibold text-foreground">{profile.displayAlias}</h1>
              <div className="mt-1">
                <JourneyBadge pregnancyStage={profile.pregnancyStage} />
              </div>
            </div>
          </div>
          {isOwner && (
            <Link
              href="/profile/edit"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              Edit profile
            </Link>
          )}
        </div>

        <div className="mt-6">
          <JourneyStageWidget pregnancyStage={profile.pregnancyStage} dueDate={profile.dueDate} />
        </div>

        {profile.bio && (
          <p className="mt-6 text-sm leading-relaxed text-foreground">{profile.bio}</p>
        )}

        {profile.location && (
          <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {profile.location}
          </div>
        )}

        {profile.interests.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-border bg-muted px-3 py-1 text-xs text-muted-foreground"
              >
                {interest}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
          {profile.postCount} posts · {profile.commentCount} comments · Member since{' '}
          {memberSince(profile.createdAt)}
        </div>
      </div>
    </main>
  );
}
