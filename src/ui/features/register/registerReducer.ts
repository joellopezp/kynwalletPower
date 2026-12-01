import { MESSAGES } from '@/domain/messages';
import type { RegistrationRequest, RegistrationResult } from '@/domain/registration';
import { validateRegistration, type RegistrationErrors } from '@/domain/validation';

export type Field = keyof RegistrationRequest;
export type TextField = Exclude<Field, 'acceptedTerms'>;
export type FieldErrors = RegistrationErrors;

export type RegisterState = {
  status: 'editing' | 'submitting' | 'registered';
  values: RegistrationRequest;
  touched: Record<Field, boolean>;
  fieldErrors: FieldErrors;
  /** El correo ya existe (respuesta del servicio); se limpia al editar el correo. */
  emailTaken: boolean;
  formError: 'unavailable' | null;
  notice: string | null;
};

export type RegisterAction =
  | { type: 'change'; field: TextField; value: string }
  | { type: 'toggleTerms'; checked: boolean }
  | { type: 'blur'; field: Field }
  | { type: 'showNotice'; message: string }
  | { type: 'submit' }
  | { type: 'result'; result: RegistrationResult };

const UNTOUCHED: Record<Field, boolean> = {
  fullName: false,
  email: false,
  password: false,
  confirmPassword: false,
  acceptedTerms: false,
};

const ALL_TOUCHED: Record<Field, boolean> = {
  fullName: true,
  email: true,
  password: true,
  confirmPassword: true,
  acceptedTerms: true,
};

export const initialRegisterState: RegisterState = {
  status: 'editing',
  values: { fullName: '', email: '', password: '', confirmPassword: '', acceptedTerms: false },
  touched: UNTOUCHED,
  fieldErrors: {},
  emailTaken: false,
  formError: null,
  notice: null,
};

/** Errores visibles: solo los de campos ya tocados (FR-008, research.md R3). */
function visibleErrors(
  values: RegistrationRequest,
  touched: Record<Field, boolean>,
  emailTaken: boolean,
): FieldErrors {
  const errors = validateRegistration(values);
  const visible: FieldErrors = {};
  for (const field of Object.keys(touched) as Field[]) {
    const message = errors[field];
    if (touched[field] && message) visible[field] = message;
  }
  if (emailTaken && !visible.email) visible.email = MESSAGES.EMAIL_TAKEN;
  return visible;
}

/** Máquina de estados del formulario de registro (data-model.md, RegisterFormState). */
export function registerReducer(state: RegisterState, action: RegisterAction): RegisterState {
  switch (action.type) {
    case 'change': {
      const values = { ...state.values, [action.field]: action.value };
      const emailTaken = action.field === 'email' ? false : state.emailTaken;
      return {
        ...state,
        values,
        emailTaken,
        formError: null,
        fieldErrors: visibleErrors(values, state.touched, emailTaken),
      };
    }

    case 'toggleTerms': {
      const values = { ...state.values, acceptedTerms: action.checked };
      const touched = { ...state.touched, acceptedTerms: true };
      return {
        ...state,
        values,
        touched,
        fieldErrors: visibleErrors(values, touched, state.emailTaken),
      };
    }

    case 'blur': {
      const touched = { ...state.touched, [action.field]: true };
      return {
        ...state,
        touched,
        fieldErrors: visibleErrors(state.values, touched, state.emailTaken),
      };
    }

    case 'showNotice':
      return { ...state, notice: action.message };

    case 'submit': {
      if (state.status !== 'editing') return state;
      const fieldErrors = visibleErrors(state.values, ALL_TOUCHED, state.emailTaken);
      // FR-010: no se registra mientras existan errores de validación.
      const status = Object.keys(fieldErrors).length > 0 ? 'editing' : 'submitting';
      return { ...state, status, touched: ALL_TOUCHED, fieldErrors, formError: null, notice: null };
    }

    case 'result':
      switch (action.result.kind) {
        case 'success':
          return { ...state, status: 'registered' };
        case 'email-taken':
          return {
            ...state,
            status: 'editing',
            emailTaken: true,
            fieldErrors: visibleErrors(state.values, state.touched, true),
          };
        case 'unavailable':
          return { ...state, status: 'editing', formError: 'unavailable' };
      }
  }
}
