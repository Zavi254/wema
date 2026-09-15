import Image from 'next/image';

export function PostImageGallery({ imageUrls }: { imageUrls: string[] }) {
  if (imageUrls.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {imageUrls.map((url) => (
        <div key={url} className="relative h-[320px] w-full overflow-hidden rounded-lg bg-muted">
          <Image src={url} alt="" fill sizes="(max-width: 768px) 100vw, 680px" className="object-cover" />
        </div>
      ))}
    </div>
  );
}
