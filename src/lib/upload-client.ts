import type { UploadPurpose } from '@/lib/validators/upload';

export async function uploadFileToStorage(file: File, purpose: UploadPurpose): Promise<string> {
  const signedUrlRes = await fetch('/api/upload/signed-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contentType: file.type, purpose }),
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

  return publicUrl;
}
