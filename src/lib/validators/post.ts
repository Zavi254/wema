import { z } from 'zod';
import { PREGNANCY_STAGES, isPregnancyStage, type PregnancyStage } from '@/lib/validators/profile';
import { postEditorSchema } from '@/lib/blocknote-schema';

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

export const FEED_SORTS = ['newest', 'liked', 'discussed'] as const;
export type FeedSort = (typeof FEED_SORTS)[number];

export const SEARCH_MAX_LENGTH = 100;
export const SEARCH_MIN_LENGTH = 2;

export type FeedFilters = {
  category: PostCategory | null;
  stage: PregnancyStage | null;
  sort: FeedSort;
  search: string | null;
};

export function parseFeedFilters(params: {
  category?: string;
  stage?: string;
  sort?: string;
  q?: string;
}): FeedFilters {
  const category = params.category && isPostCategory(params.category) ? params.category : null;
  const stage = params.stage && isPregnancyStage(params.stage) ? params.stage : null;
  const sort =
    params.sort && (FEED_SORTS as readonly string[]).includes(params.sort)
      ? (params.sort as FeedSort)
      : 'newest';
  const trimmedQuery = params.q?.trim().slice(0, SEARCH_MAX_LENGTH) ?? '';
  const search = trimmedQuery.length >= SEARCH_MIN_LENGTH ? trimmedQuery : null;

  return { category, stage, sort, search };
}

export function buildFeedHref(current: FeedFilters, changes: Partial<FeedFilters>): string {
  const next: FeedFilters = {
    category: 'category' in changes ? (changes.category ?? null) : current.category,
    stage: 'stage' in changes ? (changes.stage ?? null) : current.stage,
    sort: 'sort' in changes ? (changes.sort ?? 'newest') : current.sort,
    search: 'search' in changes ? (changes.search ?? null) : current.search,
  };

  const searchParams = new URLSearchParams();
  if (next.category) searchParams.set('category', next.category);
  if (next.stage) searchParams.set('stage', next.stage);
  if (next.sort !== 'newest') searchParams.set('sort', next.sort);
  if (next.search) searchParams.set('q', next.search);

  const query = searchParams.toString();
  return query ? `/community?${query}` : '/community';
}

export const feedPageSchema = z
  .object({
    cursor: z.string().nullable(),
    category: z.enum(POST_CATEGORIES).nullish(),
    stage: z.enum(PREGNANCY_STAGES).nullish(),
    sort: z.enum(FEED_SORTS).default('newest'),
    search: z.string().trim().max(SEARCH_MAX_LENGTH).nullish(),
  })
  .strict();

export const postTagSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_TAG_LENGTH)
  .transform((tag) => tag.toLowerCase());

const ALLOWED_BLOCK_TYPES = new Set(Object.keys(postEditorSchema.blockSpecs));

const blockSchema: z.ZodType<Record<string, unknown>> = z.lazy(() =>
  z.looseObject({
    type: z.string().refine((type) => ALLOWED_BLOCK_TYPES.has(type), {
      message: 'Unsupported block type',
    }),
    children: z.array(blockSchema).optional(),
  }),
);

const postContentSchema = z.array(blockSchema);

const postFieldsShape = {
  title: z.string().trim().min(TITLE_MIN_LENGTH).max(TITLE_MAX_LENGTH),
  content: postContentSchema,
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
};

export const createPostSchema = z.object(postFieldsShape).strict();

export const updatePostSchema = z
  .object({ postId: z.string().min(1), ...postFieldsShape })
  .strict();

export const deletePostSchema = z
  .object({ postId: z.string().min(1) })
  .strict();

export const COMMENT_MIN_LENGTH = 1;
export const COMMENT_MAX_LENGTH = 2000;
export const COMMENT_PAGE_SIZE = 20;

export const createCommentSchema = z
  .object({
    postId: z.string().min(1),
    content: z.string().trim().min(COMMENT_MIN_LENGTH).max(COMMENT_MAX_LENGTH),
    parentId: z.string().min(1).nullable(),
  })
  .strict();

export const toggleLikeSchema = z
  .object({
    postId: z.string().min(1),
    liked: z.boolean(),
  })
  .strict();

export const toggleBookmarkSchema = z
  .object({
    postId: z.string().min(1),
    bookmarked: z.boolean(),
  })
  .strict();

export const SAVED_PAGE_SIZE = 10;

export const savedPageSchema = z
  .object({
    cursor: z.string().max(120).nullable(),
  })
  .strict();

export function encodeSavedCursor(createdAt: Date, id: string): string {
  return Buffer.from(`${createdAt.toISOString()}|${id}`, 'utf8').toString('base64url');
}

export function decodeSavedCursor(cursor: string): { createdAt: Date; id: string } | null {
  let decoded: string;
  try {
    decoded = Buffer.from(cursor, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const separatorIndex = decoded.indexOf('|');
  if (separatorIndex === -1) return null;
  const isoDate = decoded.slice(0, separatorIndex);
  const id = decoded.slice(separatorIndex + 1);
  if (!id) return null;
  const createdAt = new Date(isoDate);
  if (Number.isNaN(createdAt.getTime())) return null;
  return { createdAt, id };
}
