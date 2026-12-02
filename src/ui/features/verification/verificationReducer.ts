import { MESSAGES, wrongCodeMessage } from '@/domain/messages';
import {
  attemptsLeft,
  CODE_LENGTH,
  isLocked,
  lockRemainingMs,
  registerWrongCode,
  resend,
  resendRemainingMs,
  startVerification,
  type VerificationState as DomainState,
} from '@/domain/verification';

/** Estado de la pantalla /verificacion (data-model.md). Las reglas viven en el dominio. */
export type VerificationViewState = {
  status: 'idle' | 'verifying' | 'verified';
  code: string;
  error: string | null;
  formError: string | null;
  notice: string | null;
  verification: DomainState;
  /** Derivados del dominio para el instante actual (se recalculan en cada tick). */
  lockedForMs: number;
  resendInMs: number;
};

export type VerificationAction =
  | { type: 'change'; code: string }
  | { type: 'invalidFormat' }
  | { type: 'verifying' }
  | { type: 'wrongCode'; now: number }
  | { type: 'failed'; message: string }
  | { type: 'verified' }
  | { type: 'resent'; now: number }
  | { type: 'tick'; now: number };

function withClock(state: VerificationViewState, now: number): VerificationViewState {
  return {
    ...state,
    lockedForMs: lockRemainingMs(state.verification, now),
    resendInMs: resendRemainingMs(state.verification, now),
  };
}

export function createVerificationState(now: number): VerificationViewState {
  return withClock(
    {
      status: 'idle',
      code: '',
      error: null,
      formError: null,
      notice: null,
      verification: startVerification(now),
      lockedForMs: 0,
      resendInMs: 0,
    },
    now,
  );
}

export function verificationReducer(
  state: VerificationViewState,
  action: VerificationAction,
): VerificationViewState {
  switch (action.type) {
    case 'change':
      // Caso borde CR-01: solo dígitos, como máximo CODE_LENGTH.
      return {
        ...state,
        code: action.code.replace(/\D/g, '').slice(0, CODE_LENGTH),
        error: null,
        formError: null,
        notice: null,
      };

    case 'invalidFormat':
      // US6-3: no cuenta como intento.
      return { ...state, error: MESSAGES.CODE_FORMAT };

    case 'verifying':
      return { ...state, status: 'verifying', error: null, formError: null, notice: null };

    case 'wrongCode': {
      const verification = registerWrongCode(state.verification, action.now);
      const locked = isLocked(verification, action.now);
      return withClock(
        {
          ...state,
          status: 'idle',
          code: '',
          verification,
          error: locked ? null : wrongCodeMessage(attemptsLeft(verification, action.now)),
        },
        action.now,
      );
    }

    case 'failed':
      return { ...state, status: 'idle', formError: action.message };

    case 'verified':
      return { ...state, status: 'verified' };

    case 'resent':
      return withClock(
        {
          ...state,
          verification: resend(state.verification, action.now),
          notice: MESSAGES.CODE_RESENT,
        },
        action.now,
      );

    case 'tick':
      return withClock(state, action.now);
  }
}
