import { useState } from 'react';
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from '@/lib/validators/upload';

type UploadStatus =
  | { kind: 'idle' }
  | { kind: 'uploading' }
  | { kind: 'error'; message: string };

type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

function isAllowedImageType(type: string): type is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

export function useAvatarUpload(onUploaded: (publicUrl: string) => void) {
  const [status, setStatus] = useState<UploadStatus>({ kind: 'idle' });

  async function upload(file: File) {
    if (!isAllowedImageType(file.type)) {
      setStatus({ kind: 'error', message: 'Please choose a JPG, PNG, or WEBP image.' });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setStatus({ kind: 'error', message: 'That photo is too large — please pick one under 4MB.' });
      return;
    }

    setStatus({ kind: 'uploading' });

    try {
      const signedUrlRes = await fetch('/api/upload/signed-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: file.type }),
      });

      if (!signedUrlRes.ok) {
        throw new Error('Could not prepare the upload.');
      }

      const { uploadUrl, publicUrl } = (await signedUrlRes.json()) as {
        uploadUrl: string;
        publicUrl: string;
      };

      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error('The upload didn’t go through.');
      }

      setStatus({ kind: 'idle' });
      onUploaded(publicUrl);
    } catch {
      setStatus({
        kind: 'error',
        message: "That photo didn't upload. You can try again, or add one later from your profile.",
      });
    }
  }

  function reset() {
    setStatus({ kind: 'idle' });
  }

  return { status, upload, reset };
}