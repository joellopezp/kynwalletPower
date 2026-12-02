import { MESSAGES, wrongCodeMessage } from '@/domain/messages';
import { LOCK_MS, RESEND_MS } from '@/domain/verification';
import { createVerificationState, verificationReducer } from './verificationReducer';

const T0 = 1_000_000;

function typed(code: string) {
  return verificationReducer(createVerificationState(T0), { type: 'change', code });
}

describe('verificationReducer (data-model.md · VerificationState) [AGREGA · CR-01]', () => {
  it('estado inicial: código vacío, reenvío en espera de 60 s', () => {
    const state = createVerificationState(T0);
    expect(state.code).toBe('');
    expect(state.resendInMs).toBe(RESEND_MS);
    expect(state.lockedForMs).toBe(0);
  });

  it('caso borde: solo acepta dígitos y como máximo 6', () => {
    expect(typed('12a 34-56789').code).toBe('123456');
  });

  it('US6-3: formato inválido muestra CODE_FORMAT sin contar intento', () => {
    const state = verificationReducer(typed('123'), { type: 'invalidFormat' });
    expect(state.error).toBe(MESSAGES.CODE_FORMAT);
    expect(state.verification.failedAttempts).toBe(0);
  });

  it('US6-4: código incorrecto resta un intento, avisa los restantes y vacía el campo', () => {
    let state = verificationReducer(typed('111111'), { type: 'verifying' });
    expect(state.status).toBe('verifying');
    state = verificationReducer(state, { type: 'wrongCode', now: T0 });
    expect(state.status).toBe('idle');
    expect(state.error).toBe(wrongCodeMessage(2));
    expect(state.code).toBe('');
  });

  it('US6-5: el tercer código incorrecto bloquea 5 minutos', () => {
    let state = typed('111111');
    for (let i = 0; i < 3; i++) state = verificationReducer(state, { type: 'wrongCode', now: T0 });
    expect(state.lockedForMs).toBe(LOCK_MS);
    expect(state.error).toBeNull();
  });

  it('US6-5: tick actualiza la cuenta regresiva y desbloquea al terminar', () => {
    let state = typed('111111');
    for (let i = 0; i < 3; i++) state = verificationReducer(state, { type: 'wrongCode', now: T0 });
    state = verificationReducer(state, { type: 'tick', now: T0 + 60_000 });
    expect(state.lockedForMs).toBe(LOCK_MS - 60_000);
    state = verificationReducer(state, { type: 'tick', now: T0 + LOCK_MS });
    expect(state.lockedForMs).toBe(0);
  });

  it('US6-6: tick actualiza el contador de reenvío', () => {
    const state = verificationReducer(createVerificationState(T0), {
      type: 'tick',
      now: T0 + 59_000,
    });
    expect(state.resendInMs).toBe(1000);
  });

  it('US6-7: reenviado reinicia el contador, avisa y no desbloquea', () => {
    let state = typed('111111');
    for (let i = 0; i < 3; i++) state = verificationReducer(state, { type: 'wrongCode', now: T0 });
    state = verificationReducer(state, { type: 'resent', now: T0 + RESEND_MS });
    expect(state.resendInMs).toBe(RESEND_MS);
    expect(state.notice).toBe(MESSAGES.CODE_RESENT);
    expect(state.lockedForMs).toBeGreaterThan(0);
  });

  it('escribir borra el error y el aviso', () => {
    let state = verificationReducer(typed('1'), { type: 'invalidFormat' });
    state = verificationReducer({ ...state, notice: 'x' }, { type: 'change', code: '12' });
    expect(state.error).toBeNull();
    expect(state.notice).toBeNull();
  });

  it('failed guarda un error general y vuelve a idle', () => {
    let state = verificationReducer(typed('123456'), { type: 'verifying' });
    state = verificationReducer(state, { type: 'failed', message: MESSAGES.VERIFY_UNAVAILABLE });
    expect(state.status).toBe('idle');
    expect(state.formError).toBe(MESSAGES.VERIFY_UNAVAILABLE);
  });

  it('verified deja la pantalla en estado final', () => {
    const state = verificationReducer(typed('123456'), { type: 'verified' });
    expect(state.status).toBe('verified');
  });
});
