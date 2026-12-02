import { MESSAGES } from '@/domain/messages';
import type { RegistrationRequest, StartRegistrationResult } from '@/domain/registration';
import { validateRegistration, type RegistrationErrors } from '@/domain/validation';

export type Field = keyof RegistrationRequest;
export type TextField = Exclude<Field, 'acceptedTerms'>;
export type FieldErrors = RegistrationErrors;

/** Datos que se conservan al volver desde /verificacion con "Cambiar celular" (FR-032). */
export type RegisterDraft = Pick<RegistrationRequest, 'fullName' | 'email' | 'phone'>;

export type RegisterState = {
  status: 'editing' | 'submitting' | 'code-sent';
  values: RegistrationRequest;
  touched: Record<Field, boolean>;
  fieldErrors: FieldErrors;
  /** Dato ya registrado según el servicio; se limpia al editar ese campo (FR-012, FR-024). */
  taken: 'email' | 'phone' | null;
  formError: 'unavailable' | null;
};

export type RegisterAction =
  | { type: 'change'; field: TextField; value: string }
  | { type: 'toggleTerms'; checked: boolean }
  | { type: 'blur'; field: Field }
  | { type: 'submit' }
  | { type: 'result'; result: StartRegistrationResult };

const UNTOUCHED: Record<Field, boolean> = {
  fullName: false,
  email: false,
  phone: false,
  password: false,
  confirmPassword: false,
  acceptedTerms: false,
};

const ALL_TOUCHED: Record<Field, boolean> = {
  fullName: true,
  email: true,
  phone: true,
  password: true,
  confirmPassword: true,
  acceptedTerms: true,
};

const TAKEN_MESSAGES = { email: MESSAGES.EMAIL_TAKEN, phone: MESSAGES.PHONE_TAKEN } as const;

export const initialRegisterState: RegisterState = {
  status: 'editing',
  values: {
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  },
  touched: UNTOUCHED,
  fieldErrors: {},
  taken: null,
  formError: null,
};

/** Estado inicial con el borrador de "Cambiar celular": las contraseñas se vuelven a escribir. */
export function createInitialRegisterState(draft?: RegisterDraft): RegisterState {
  if (!draft) return initialRegisterState;
  return { ...initialRegisterState, values: { ...initialRegisterState.values, ...draft } };
}

/** Errores visibles: solo los de campos ya tocados (FR-008, research.md R3). */
function visibleErrors(
  values: RegistrationRequest,
  touched: Record<Field, boolean>,
  taken: RegisterState['taken'],
): FieldErrors {
  const errors = validateRegistration(values);
  const visible: FieldErrors = {};
  for (const field of Object.keys(touched) as Field[]) {
    const message = errors[field];
    if (touched[field] && message) visible[field] = message;
  }
  if (taken && !visible[taken]) visible[taken] = TAKEN_MESSAGES[taken];
  return visible;
}

/** Máquina de estados del formulario de registro (data-model.md, RegisterFormState). */
export function registerReducer(state: RegisterState, action: RegisterAction): RegisterState {
  switch (action.type) {
    case 'change': {
      const values = { ...state.values, [action.field]: action.value };
      const taken = action.field === state.taken ? null : state.taken;
      return {
        ...state,
        values,
        taken,
        formError: null,
        fieldErrors: visibleErrors(values, state.touched, taken),
      };
    }

    case 'toggleTerms': {
      const values = { ...state.values, acceptedTerms: action.checked };
      const touched = { ...state.touched, acceptedTerms: true };
      return {
        ...state,
        values,
        touched,
        fieldErrors: visibleErrors(values, touched, state.taken),
      };
    }

    case 'blur': {
      const touched = { ...state.touched, [action.field]: true };
      return { ...state, touched, fieldErrors: visibleErrors(state.values, touched, state.taken) };
    }

    case 'submit': {
      if (state.status !== 'editing') return state;
      const fieldErrors = visibleErrors(state.values, ALL_TOUCHED, state.taken);
      // FR-010: no se continúa mientras existan errores de validación.
      const status = Object.keys(fieldErrors).length > 0 ? 'editing' : 'submitting';
      return { ...state, status, touched: ALL_TOUCHED, fieldErrors, formError: null };
    }

    case 'result':
      switch (action.result.kind) {
        case 'code-sent':
          return { ...state, status: 'code-sent' };
        case 'email-taken':
        case 'phone-taken': {
          const taken = action.result.kind === 'email-taken' ? 'email' : 'phone';
          return {
            ...state,
            status: 'editing',
            taken,
            fieldErrors: visibleErrors(state.values, state.touched, taken),
          };
        }
        case 'unavailable':
          return { ...state, status: 'editing', formError: 'unavailable' };
      }
  }
}
