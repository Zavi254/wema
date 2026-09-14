import { z } from 'zod';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const IMAGE_EXTENSIONS: Record<(typeof ALLOWED_IMAGE_TYPES)[number], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

export const UPLOAD_PURPOSES = ['avatar', 'post'] as const;
export type UploadPurpose = (typeof UPLOAD_PURPOSES)[number];

export const UPLOAD_PATH_PREFIXES: Record<UploadPurpose, string> = {
  avatar: 'avatars/',
  post: 'posts/',
};

export const signedUrlRequestSchema = z
  .object({
    contentType: z.enum(ALLOWED_IMAGE_TYPES),
    purpose: z.enum(UPLOAD_PURPOSES).default('avatar'),
  })
  .strict();
