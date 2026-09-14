import { useState } from 'react';
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from '@/lib/validators/upload';
import { uploadFileToStorage } from '@/lib/upload-client';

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
      const publicUrl = await uploadFileToStorage(file, 'avatar');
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