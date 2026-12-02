import { MESSAGES } from '@/domain/messages';
import {
  createInitialRegisterState,
  initialRegisterState,
  registerReducer,
  type RegisterState,
} from './registerReducer';

const filled: RegisterState = {
  ...initialRegisterState,
  values: {
    fullName: 'Ana Pérez',
    email: 'ana@example.test',
    phone: '912345678',
    password: 'Secreto#2026',
    confirmPassword: 'Secreto#2026',
    acceptedTerms: true,
  },
};

const pending = {
  displayName: 'Ana Pérez',
  email: 'ana@example.test',
  phone: '+51912345678',
  password: 'Secreto#2026',
};

describe('registerReducer (data-model.md · RegisterFormState)', () => {
  it('estado inicial: campos vacíos, términos sin aceptar y sin errores', () => {
    expect(initialRegisterState.values).toEqual({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    });
    expect(initialRegisterState.fieldErrors).toEqual({});
  });

  it('FR-032 [AGREGA · CR-01]: el borrador precarga nombre, correo y celular, no contraseñas', () => {
    const state = createInitialRegisterState({
      fullName: 'Ana Pérez',
      email: 'ana@example.test',
      phone: '912345678',
    });
    expect(state.values).toMatchObject({ fullName: 'Ana Pérez', phone: '912345678', password: '' });
    expect(createInitialRegisterState()).toBe(initialRegisterState);
  });

  it('FR-008: un campo sin tocar no muestra error al cambiar', () => {
    const state = registerReducer(initialRegisterState, {
      type: 'change',
      field: 'email',
      value: 'mal',
    });
    expect(state.fieldErrors).toEqual({});
  });

  it('FR-008: al salir del campo se muestra su error', () => {
    const state = registerReducer(
      { ...initialRegisterState, values: { ...initialRegisterState.values, phone: '81' } },
      { type: 'blur', field: 'phone' },
    );
    expect(state.fieldErrors).toEqual({ phone: MESSAGES.PHONE_INVALID });
  });

  it('FR-009 [MODIFICA · CR-01]: submit con errores marca todo como tocado (6 mensajes)', () => {
    const state = registerReducer(initialRegisterState, { type: 'submit' });
    expect(state.status).toBe('editing');
    expect(Object.keys(state.fieldErrors)).toHaveLength(6);
  });

  it('submit válido pasa a submitting y limpia el error general', () => {
    const state = registerReducer({ ...filled, formError: 'unavailable' }, { type: 'submit' });
    expect(state.status).toBe('submitting');
    expect(state.formError).toBeNull();
  });

  it('FR-011: submit durante submitting se ignora', () => {
    const submitting = { ...filled, status: 'submitting' as const };
    expect(registerReducer(submitting, { type: 'submit' })).toBe(submitting);
  });

  it('FR-012: email-taken muestra el error en el correo y conserva los valores', () => {
    const state = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'email-taken' } },
    );
    expect(state.status).toBe('editing');
    expect(state.fieldErrors.email).toBe(MESSAGES.EMAIL_TAKEN);
    expect(state.values).toEqual(filled.values);
  });

  it('US2-12 / FR-024 [AGREGA · CR-01]: phone-taken muestra el error en el celular', () => {
    const state = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'phone-taken' } },
    );
    expect(state.fieldErrors.phone).toBe(MESSAGES.PHONE_TAKEN);
    expect(state.fieldErrors.email).toBeUndefined();
  });

  it('el error de dato existente desaparece al editar ese campo', () => {
    const taken = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'phone-taken' } },
    );
    const otherField = registerReducer(taken, { type: 'change', field: 'email', value: 'x@y.co' });
    expect(otherField.fieldErrors.phone).toBe(MESSAGES.PHONE_TAKEN);
    const state = registerReducer(taken, { type: 'change', field: 'phone', value: '987654321' });
    expect(state.fieldErrors.phone).toBeUndefined();
  });

  it('FR-020: unavailable muestra el error general y conserva los valores', () => {
    const state = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'unavailable' } },
    );
    expect(state.status).toBe('editing');
    expect(state.formError).toBe('unavailable');
    expect(state.values).toEqual(filled.values);
  });

  it('US1-1 [MODIFICA · CR-01]: code-sent deja el formulario listo para verificar', () => {
    const state = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'code-sent', pending } },
    );
    expect(state.status).toBe('code-sent');
  });

  it('toggleTerms marca la casilla como tocada (caso borde: desmarcar)', () => {
    const state = registerReducer(filled, { type: 'toggleTerms', checked: false });
    expect(state.values.acceptedTerms).toBe(false);
    expect(state.fieldErrors.acceptedTerms).toBe(MESSAGES.TERMS_REQUIRED);
  });
});
