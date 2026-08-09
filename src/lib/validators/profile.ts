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