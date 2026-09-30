import {
  DUE_DATE_STAGES,
  type Interest,
  type PregnancyStage,
  type TreatmentType,
} from '@/lib/validators/profile';

export type OnboardingFormState = {
  name: string;
  displayAlias: string;
  bio: string;
  avatarUrl: string | null;
  pregnancyStage: PregnancyStage | null;
  dueDate: string | null;
  treatmentType: TreatmentType | null;
  location: string;
  interests: Interest[];
};

export const initialOnboardingState: OnboardingFormState = {
  name: '',
  displayAlias: '',
  bio: '',
  avatarUrl: null,
  pregnancyStage: null,
  dueDate: null,
  treatmentType: null,
  location: '',
  interests: [],
};

export function createInitialOnboardingState(prefill: { name: string }): OnboardingFormState {
  return { ...initialOnboardingState, name: prefill.name };
}

export type OnboardingAction =
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_DISPLAY_ALIAS'; displayAlias: string }
  | { type: 'SET_BIO'; bio: string }
  | { type: 'SET_AVATAR_URL'; avatarUrl: string | null }
  | { type: 'SET_STAGE'; pregnancyStage: PregnancyStage }
  | { type: 'SET_DUE_DATE'; dueDate: string | null }
  | { type: 'SET_TREATMENT_TYPE'; treatmentType: TreatmentType | null }
  | { type: 'SET_LOCATION'; location: string }
  | { type: 'TOGGLE_INTEREST'; interest: Interest };

export function onboardingReducer(
  state: OnboardingFormState,
  action: OnboardingAction,
): OnboardingFormState {
  switch (action.type) {
    case 'SET_NAME':
      return { ...state, name: action.name };
    case 'SET_DISPLAY_ALIAS':
      return { ...state, displayAlias: action.displayAlias };
    case 'SET_BIO':
      return { ...state, bio: action.bio };
    case 'SET_AVATAR_URL':
      return { ...state, avatarUrl: action.avatarUrl };
    case 'SET_STAGE':
      return {
        ...state,
        pregnancyStage: action.pregnancyStage,
        dueDate: DUE_DATE_STAGES.includes(action.pregnancyStage) ? state.dueDate : null,
        treatmentType:
          action.pregnancyStage === 'fertility_treatment' ? state.treatmentType : null,
      };
    case 'SET_DUE_DATE':
      return { ...state, dueDate: action.dueDate };
    case 'SET_TREATMENT_TYPE':
      return { ...state, treatmentType: action.treatmentType };
    case 'SET_LOCATION':
      return { ...state, location: action.location };
    case 'TOGGLE_INTEREST':
      return {
        ...state,
        interests: state.interests.includes(action.interest)
          ? state.interests.filter((i) => i !== action.interest)
          : [...state.interests, action.interest],
      };
    default:
      return state;
  }
}