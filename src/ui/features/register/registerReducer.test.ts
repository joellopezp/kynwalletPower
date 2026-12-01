import { MESSAGES } from '@/domain/messages';
import { initialRegisterState, registerReducer, type RegisterState } from './registerReducer';

const filled: RegisterState = {
  ...initialRegisterState,
  values: {
    fullName: 'Ana Pérez',
    email: 'ana@example.test',
    password: 'secreto-123',
    confirmPassword: 'secreto-123',
    acceptedTerms: true,
  },
};

describe('registerReducer (data-model.md · RegisterFormState)', () => {
  it('estado inicial: campos vacíos, términos sin aceptar y sin errores', () => {
    expect(initialRegisterState.values).toEqual({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    });
    expect(initialRegisterState.fieldErrors).toEqual({});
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
      { ...initialRegisterState, values: { ...initialRegisterState.values, email: 'mal' } },
      { type: 'blur', field: 'email' },
    );
    expect(state.fieldErrors).toEqual({ email: MESSAGES.EMAIL_INVALID });
  });

  it('FR-009: submit con errores marca todo como tocado y no pasa a submitting', () => {
    const state = registerReducer(initialRegisterState, { type: 'submit' });
    expect(state.status).toBe('editing');
    expect(Object.keys(state.fieldErrors)).toHaveLength(5);
  });

  it('submit válido pasa a submitting y limpia avisos', () => {
    const state = registerReducer(
      { ...filled, notice: 'x', formError: 'unavailable' },
      {
        type: 'submit',
      },
    );
    expect(state.status).toBe('submitting');
    expect(state.notice).toBeNull();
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

  it('FR-012: el error de correo existente desaparece al editar el correo', () => {
    const taken = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'email-taken' } },
    );
    const state = registerReducer(taken, {
      type: 'change',
      field: 'email',
      value: 'otra@example.test',
    });
    expect(state.fieldErrors.email).toBeUndefined();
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

  it('success deja el formulario en estado registrado', () => {
    const state = registerReducer(
      { ...filled, status: 'submitting' },
      { type: 'result', result: { kind: 'success', email: 'ana@example.test' } },
    );
    expect(state.status).toBe('registered');
  });

  it('toggleTerms marca la casilla como tocada (caso borde: desmarcar)', () => {
    const state = registerReducer(filled, { type: 'toggleTerms', checked: false });
    expect(state.values.acceptedTerms).toBe(false);
    expect(state.fieldErrors.acceptedTerms).toBe(MESSAGES.TERMS_REQUIRED);
  });

  it('showNotice guarda el aviso', () => {
    const state = registerReducer(initialRegisterState, {
      type: 'showNotice',
      message: MESSAGES.COMING_SOON,
    });
    expect(state.notice).toBe(MESSAGES.COMING_SOON);
  });
});
