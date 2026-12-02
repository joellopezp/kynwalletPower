/**
 * Reglas de la verificación del celular (US6, FR-028, FR-029 · CR-01, research.md R11).
 * Funciones puras: el instante actual (`now`, en ms) se inyecta para poder probarlas.
 */
export const MAX_ATTEMPTS = 3;
export const LOCK_MS = 5 * 60_000;
export const RESEND_MS = 60_000;
export const CODE_LENGTH = 6;

const CODE_PATTERN = new RegExp(`^\\d{${CODE_LENGTH}}$`);

export type VerificationState = {
  failedAttempts: number;
  lockedUntil: number | null;
  lastSentAt: number;
};

export function startVerification(now: number): VerificationState {
  return { failedAttempts: 0, lockedUntil: null, lastSentAt: now };
}

/** US6-3: un código con formato inválido no cuenta como intento. */
export function isCodeFormatValid(code: string): boolean {
  return CODE_PATTERN.test(code);
}

export function isLocked(state: VerificationState, now: number): boolean {
  return state.lockedUntil !== null && now < state.lockedUntil;
}

export function lockRemainingMs(state: VerificationState, now: number): number {
  return isLocked(state, now) && state.lockedUntil !== null ? state.lockedUntil - now : 0;
}

/** Al vencer el bloqueo se habilitan intentos nuevos (Clarificación CR-01). */
function failedAttemptsAt(state: VerificationState, now: number): number {
  const lockExpired = state.lockedUntil !== null && now >= state.lockedUntil;
  return lockExpired ? 0 : state.failedAttempts;
}

export function attemptsLeft(state: VerificationState, now: number): number {
  return MAX_ATTEMPTS - failedAttemptsAt(state, now);
}

/** US6-4 / US6-5: suma un intento fallido y bloquea al llegar al máximo. */
export function registerWrongCode(state: VerificationState, now: number): VerificationState {
  if (isLocked(state, now)) return state;
  const failedAttempts = failedAttemptsAt(state, now) + 1;
  return {
    ...state,
    failedAttempts,
    lockedUntil: failedAttempts >= MAX_ATTEMPTS ? now + LOCK_MS : null,
  };
}

export function resendRemainingMs(state: VerificationState, now: number): number {
  return Math.max(0, state.lastSentAt + RESEND_MS - now);
}

/** US6-7: reenviar reinicia el contador de 60 s; no levanta el bloqueo. */
export function resend(state: VerificationState, now: number): VerificationState {
  return { ...state, lastSentAt: now };
}
