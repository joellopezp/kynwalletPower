import {
  CODE_LENGTH,
  isCodeFormatValid,
  isLocked,
  LOCK_MS,
  lockRemainingMs,
  MAX_ATTEMPTS,
  registerWrongCode,
  resend,
  RESEND_MS,
  resendRemainingMs,
  startVerification,
  attemptsLeft,
} from './verification';

const T0 = 1_000_000;

describe('verification · reglas de US6 [AGREGA · CR-01]', () => {
  it('constantes de la spec: 3 intentos, 5 min de bloqueo, 60 s de reenvío, 6 dígitos', () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect(LOCK_MS).toBe(5 * 60_000);
    expect(RESEND_MS).toBe(60_000);
    expect(CODE_LENGTH).toBe(6);
  });

  it.each([
    ['123456', true],
    ['12345', false],
    ['1234567', false],
    ['12a456', false],
    ['123 56', false],
  ])('US6-3: formato de %j → %s', (code, expected) => {
    expect(isCodeFormatValid(code)).toBe(expected);
  });

  it('US6-4: cada código incorrecto resta un intento', () => {
    let state = startVerification(T0);
    expect(attemptsLeft(state, T0)).toBe(3);
    state = registerWrongCode(state, T0);
    expect(attemptsLeft(state, T0)).toBe(2);
    expect(isLocked(state, T0)).toBe(false);
  });

  it('US6-5 / FR-029: el tercer fallo bloquea durante 5 minutos', () => {
    let state = startVerification(T0);
    for (let i = 0; i < 3; i++) state = registerWrongCode(state, T0);
    expect(isLocked(state, T0)).toBe(true);
    expect(lockRemainingMs(state, T0 + 60_000)).toBe(4 * 60_000);
    expect(isLocked(state, T0 + LOCK_MS - 1)).toBe(true);
  });

  it('US6-5: al vencer el bloqueo se habilitan 3 intentos nuevos', () => {
    let state = startVerification(T0);
    for (let i = 0; i < 3; i++) state = registerWrongCode(state, T0);
    const after = T0 + LOCK_MS;
    expect(isLocked(state, after)).toBe(false);
    expect(lockRemainingMs(state, after)).toBe(0);
    expect(attemptsLeft(state, after)).toBe(3);
    state = registerWrongCode(state, after);
    expect(attemptsLeft(state, after)).toBe(2);
  });

  it('durante el bloqueo un intento más no cambia el estado', () => {
    let state = startVerification(T0);
    for (let i = 0; i < 3; i++) state = registerWrongCode(state, T0);
    expect(registerWrongCode(state, T0 + 1000)).toBe(state);
  });

  it('US6-6 / FR-028: el reenvío queda disponible a los 60 s', () => {
    const state = startVerification(T0);
    expect(resendRemainingMs(state, T0)).toBe(RESEND_MS);
    expect(resendRemainingMs(state, T0 + 59_000)).toBe(1000);
    expect(resendRemainingMs(state, T0 + RESEND_MS)).toBe(0);
  });

  it('US6-7: reenviar reinicia el contador pero no levanta el bloqueo', () => {
    let state = startVerification(T0);
    for (let i = 0; i < 3; i++) state = registerWrongCode(state, T0);
    const later = T0 + RESEND_MS;
    state = resend(state, later);
    expect(resendRemainingMs(state, later)).toBe(RESEND_MS);
    expect(isLocked(state, later)).toBe(true);
  });
});
