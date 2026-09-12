import Image from 'next/image';

// Filenames chosen by developer from downloaded Unsplash photos — see
// DECISIONS.md's "Landing Page Images" entry. Server Component (no
// animation here — this is static social proof, not something that
// benefits from motion).
const AVATAR_FILES = [
  'avatar-1.jpg',
  'avatar-2.jpg',
  'avatar-3.jpg',
  'avatar-4.jpg',
  'avatar-5.jpg',
];

export function AvatarStack({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const dimension = size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';
  const px = size === 'lg' ? '64px' : '48px';

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-3">
        {AVATAR_FILES.map((file, i) => (
          <div
            key={file}
            className={`relative overflow-hidden rounded-full border-2 border-background ${dimension}`}
            style={{ zIndex: AVATAR_FILES.length - i }}
          >
            <Image
              src={`/images/landing/${file}`}
              alt=""
              fill
              sizes={px}
              className="object-cover"
            />
          </div>
        ))}
      </div>
      {/* No specific user count — the app has 0 real users as of this
          writing (see SPRINT-TRACKER.md Progress Summary). A fabricated
          number here is a trust/integrity issue, not a copy-polish
          nitpick, per Femtech Domain Expert review: this is the first
          page a woman may see while deciding whether to disclose a loss,
          a fertility struggle, or an unannounced pregnancy to a stranger
          — being misled by the product itself compounds that risk. Only
          replace this with a real number once one exists (e.g. post
          S11-05/S11-06 launch). */}
      <span className="text-sm text-muted-foreground">
        Women supporting each other, every step of the way
      </span>
    </div>
  );
}
