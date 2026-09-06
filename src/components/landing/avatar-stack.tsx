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

export function AvatarStack() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-3">
        {AVATAR_FILES.map((file, i) => (
          <div
            key={file}
            className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-background"
            style={{ zIndex: AVATAR_FILES.length - i }}
          >
            <Image
              src={`/images/landing/${file}`}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
      <span className="text-sm text-muted-foreground">
        Join 500+ women supporting each other
      </span>
    </div>
  );
}
