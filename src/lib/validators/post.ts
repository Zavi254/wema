import { z } from 'zod';

export const POST_CATEGORIES = ['question', 'experience', 'tip', 'support'] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

export function isPostCategory(value: string): value is PostCategory {
  return (POST_CATEGORIES as readonly string[]).includes(value);
}

export const TITLE_MIN_LENGTH = 5;
export const TITLE_MAX_LENGTH = 200;
export const CONTENT_MIN_LENGTH = 20;
export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 24;
export const MAX_POST_IMAGES = 3;
export const FEED_PAGE_SIZE = 10;

export const feedPageSchema = z.object({ cursor: z.string().nullable() }).strict();

export const postTagSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_TAG_LENGTH)
  .transform((tag) => tag.toLowerCase());

export const createPostSchema = z
  .object({
    title: z.string().trim().min(TITLE_MIN_LENGTH).max(TITLE_MAX_LENGTH),
    content: z.array(z.record(z.string(), z.unknown())),
    contentText: z.string().min(CONTENT_MIN_LENGTH),
    category: z.enum(POST_CATEGORIES),
    tags: z
      .array(postTagSchema)
      .max(MAX_TAGS)
      .superRefine((tags, ctx) => {
        if (new Set(tags).size !== tags.length) {
          ctx.addIssue({ code: 'custom', message: 'Duplicate tags are not allowed' });
        }
      }),
    imageUrls: z.array(z.string()).max(MAX_POST_IMAGES),
  })
  .strict();
