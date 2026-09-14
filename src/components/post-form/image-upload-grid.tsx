'use client';

import { useState } from 'react';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from '@/lib/validators/upload';
import { MAX_POST_IMAGES } from '@/lib/validators/post';
import { uploadFileToStorage } from '@/lib/upload-client';

type StagedImage = { id: string; url: string | null; status: 'uploading' | 'error' | 'done' };

function isAllowedImageType(type: string): type is (typeof ALLOWED_IMAGE_TYPES)[number] {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

export function ImageUploadGrid({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [staged, setStaged] = useState<StagedImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList) {
    setError(null);
    const remaining = MAX_POST_IMAGES - value.length - staged.length;
    const toUpload = Array.from(files).slice(0, Math.max(0, remaining));

    for (const file of toUpload) {
      if (!isAllowedImageType(file.type)) {
        setError('Please choose JPG, PNG, or WEBP images.');
        continue;
      }
      if (file.size > MAX_AVATAR_BYTES) {
        setError('One of those photos is too large — please pick one under 4MB.');
        continue;
      }

      const id = crypto.randomUUID();
      setStaged((prev) => [...prev, { id, url: null, status: 'uploading' }]);

      try {
        const publicUrl = await uploadFileToStorage(file, 'post');
        setStaged((prev) => prev.filter((s) => s.id !== id));
        onChange([...value, publicUrl]);
      } catch {
        setStaged((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status: 'error' } : s)),
        );
      }
    }
  }

  function removeImage(url: string) {
    onChange(value.filter((u) => u !== url));
  }

  function dismissFailed(id: string) {
    setStaged((prev) => prev.filter((s) => s.id !== id));
  }

  const atLimit = value.length + staged.length >= MAX_POST_IMAGES;

  return (
    <div className="flex flex-col gap-2">
      {!atLimit && (
        <label className="flex h-[100px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border bg-muted hover:border-primary">
          <ImagePlus className="text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Drop images here or click to upload</span>
          <input
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      {(value.length > 0 || staged.length > 0) && (
        <div className="flex flex-wrap gap-3">
          {value.map((url) => (
            <div key={url} className="group relative h-20 w-20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                className="h-full w-full rounded-lg border border-border object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(url)}
                aria-label="Remove image"
                className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                <X size={14} />
              </button>
            </div>
          ))}

          {staged.map((s) => (
            <div key={s.id} className="relative flex h-20 w-20 items-center justify-center rounded-lg border border-border bg-muted">
              {s.status === 'uploading' && <Loader2 className="animate-spin text-muted-foreground" />}
              {s.status === 'error' && (
                <button
                  type="button"
                  onClick={() => dismissFailed(s.id)}
                  className="text-xs text-destructive underline"
                >
                  Failed — remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
