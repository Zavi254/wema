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