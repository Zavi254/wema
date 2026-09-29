import { z } from 'zod';
import { nameSchema } from '@/lib/validators/auth';
import { UPLOAD_PATH_PREFIXES } from '@/lib/validators/upload';

export const PREGNANCY_STAGES = [
  'trying_naturally',
  'fertility_treatment',
  'trimester1',
  'trimester2',
  'trimester3',
  'postpartum',
  'supporter',
] as const;

export type PregnancyStage = (typeof PREGNANCY_STAGES)[number];

export function isPregnancyStage(value: string | null): value is PregnancyStage {
  return value !== null && (PREGNANCY_STAGES as readonly string[]).includes(value);
}

export const TREATMENT_TYPES = ['IVF', 'IUI', 'other'] as const;

export type TreatmentType = (typeof TREATMENT_TYPES)[number];

export const DUE_DATE_STAGES: readonly PregnancyStage[] = [
  'trimester1',
  'trimester2',
  'trimester3',
];

export const BIO_MAX_LENGTH = 300;

export const INTERESTS = [
  'Solo TTC',
  'IVF Journey',
  'Two-Week Wait',
  'High-Risk Pregnancy',
  'Pregnancy & Baby Loss',
  'First Pregnancy',
  'Birth Prep & Stories',
  'NICU Journey',
  'Postpartum Recovery',
  'Breastfeeding Support',
  'Newborn Sleep',
  'Supporting a Partner',
  'Far From Family',
  'Nutrition & Eating',
  'Financial Planning',
  'Healthcare Abroad',
  'Relationships',
  'Multiples Pregnancy',
  'Mental Health',
  'Secondary Infertility',
] as const;

export type Interest = (typeof INTERESTS)[number];

export const MIN_INTERESTS = 3;

// Server-generated key prefix from /src/app/api/upload/signed-url/route.ts
// (`avatars/${user.id}/${uuid}.ext`) — used to verify a submitted avatarUrl
// actually belongs to the caller, not just that it's a well-formed URL.
export const AVATAR_PATH_PREFIX = UPLOAD_PATH_PREFIXES.avatar;

const RESERVED_ALIASES = [
  'admin',
  'administrator',
  'mamacircle',
  'wema',
  'wemahealth',
  'moderator',
  'mod',
  'support',
  'team',
  'official',
  'help',
  'staff',
] as const;

export const displayAliasSchema = z
  .string()
  .trim()
  .min(3, 'Choose at least 3 characters')
  .max(24, 'Keep it under 24 characters')
  .regex(
    /^[a-zA-Z0-9][a-zA-Z0-9 _-]*[a-zA-Z0-9]$/,
    'Use only letters, numbers, spaces, - or _',
  )
  .refine(
    (value) => !RESERVED_ALIASES.includes(value.toLowerCase().replace(/[\s_-]/g, '') as never),
    { error: 'That name is reserved — please choose another' },
  );

const MS_PER_DAY = 86_400_000;
const DUE_DATE_MIN_MS = 15 * MS_PER_DAY; // 2 weeks in the past + 1 day of timezone slack
const DUE_DATE_MAX_MS = (40 * 7 + 1) * MS_PER_DAY; // 40 weeks out + 1 day of timezone slack

export const completeOnboardingSchema = z
  .object({
    name: nameSchema.max(100),
    displayAlias: displayAliasSchema,
    bio: z.string().trim().max(BIO_MAX_LENGTH),
    avatarUrl: z.url().nullable(),
    pregnancyStage: z.enum(PREGNANCY_STAGES),
    dueDate: z.iso.date().nullable(),
    treatmentType: z.enum(TREATMENT_TYPES).nullable(),
    location: z.string().trim().max(200),
    interests: z
      .array(z.enum(INTERESTS))
      .min(MIN_INTERESTS)
      .max(INTERESTS.length)
      .refine((arr) => new Set(arr).size === arr.length, {
        error: 'Duplicate interests are not allowed',
      }),
  })
  .strict()
  .superRefine((data, ctx) => {
    const needsDueDate = DUE_DATE_STAGES.includes(data.pregnancyStage);
    if (needsDueDate && data.dueDate === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['dueDate'],
        message: 'dueDate is required for this stage',
      });
    }
    if (!needsDueDate && data.dueDate !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['dueDate'],
        message: 'dueDate must not be set for this stage',
      });
    }

    const needsTreatment = data.pregnancyStage === 'fertility_treatment';
    if (needsTreatment && data.treatmentType === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['treatmentType'],
        message: 'treatmentType is required for this stage',
      });
    }
    if (!needsTreatment && data.treatmentType !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['treatmentType'],
        message: 'treatmentType must not be set for this stage',
      });
    }

    if (data.dueDate !== null) {
      const due = new Date(`${data.dueDate}T00:00:00Z`).getTime();
      const now = Date.now();
      if (due < now - DUE_DATE_MIN_MS || due > now + DUE_DATE_MAX_MS) {
        ctx.addIssue({
          code: 'custom',
          path: ['dueDate'],
          message: 'dueDate is outside a plausible range',
        });
      }
    }
  });

export type CompleteOnboardingInput = z.infer<typeof completeOnboardingSchema>;

// Same schema, reused for editing an already-onboarded profile (S3-12) —
// every conditional-field rule (dueDate/treatmentType tied to
// pregnancyStage) applies identically to an edit as it does to first-time
// completion, so this is a named alias, not a copy, per the acceptance
// criteria's "reuse the schema, don't duplicate."
export const profileFormSchema = completeOnboardingSchema;

export type ProfileFormInput = CompleteOnboardingInput;

export const updatePrivacySchema = z.object({ isPrivate: z.boolean() }).strict();

export type UpdatePrivacyInput = z.infer<typeof updatePrivacySchema>;