import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { ConfirmRegistration } from '@/application/confirmRegistration';
import type { ResendCode } from '@/application/resendCode';
import { MESSAGES } from '@/domain/messages';
import type { NewAccount } from '@/domain/registration';
import { isCodeFormatValid } from '@/domain/verification';
import { createVerificationState, verificationReducer } from './verificationReducer';

const TICK_MS = 1000;

type Options = {
  pending: NewAccount;
  confirmRegistration: ConfirmRegistration;
  resendCode: ResendCode;
  onVerified: (email: string) => void;
};

/** Orquesta la pantalla de verificación; las reglas de tiempo e intentos están en el dominio. */
export function useVerification({ pending, confirmRegistration, resendCode, onVerified }: Options) {
  const [state, dispatch] = useReducer(verificationReducer, undefined, () =>
    createVerificationState(Date.now()),
  );
  const inFlight = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    // Contadores de reenvío (FR-028) y bloqueo (FR-029), actualizados cada segundo.
    const timer = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), TICK_MS);
    return () => {
      mounted.current = false;
      clearInterval(timer);
    };
  }, []);

  const change = useCallback((code: string) => dispatch({ type: 'change', code }), []);

  /** Devuelve false si el código no tiene el formato esperado, para gestionar el foco. */
  const verify = useCallback((): boolean => {
    if (inFlight.current || state.lockedForMs > 0) return true;
    if (!isCodeFormatValid(state.code)) {
      dispatch({ type: 'invalidFormat' });
      return false;
    }
    inFlight.current = true;
    dispatch({ type: 'verifying' });
    void confirmRegistration(pending, state.code).then((result) => {
      inFlight.current = false;
      if (!mounted.current) return;
      switch (result.kind) {
        case 'success':
          dispatch({ type: 'verified' });
          onVerified(result.email);
          return;
        case 'invalid-code':
          dispatch({ type: 'wrongCode', now: Date.now() });
          return;
        case 'email-taken':
          dispatch({ type: 'failed', message: MESSAGES.EMAIL_TAKEN });
          return;
        case 'phone-taken':
          dispatch({ type: 'failed', message: MESSAGES.PHONE_TAKEN });
          return;
        case 'unavailable':
          dispatch({ type: 'failed', message: MESSAGES.VERIFY_UNAVAILABLE });
      }
    });
    return true;
  }, [confirmRegistration, onVerified, pending, state.code, state.lockedForMs]);

  const resend = useCallback(() => {
    if (state.resendInMs > 0) return;
    void resendCode(pending.phone).then((ok) => {
      if (!mounted.current) return;
      if (ok) dispatch({ type: 'resent', now: Date.now() });
      else dispatch({ type: 'failed', message: MESSAGES.VERIFY_UNAVAILABLE });
    });
  }, [pending.phone, resendCode, state.resendInMs]);

  return { state, change, verify, resend };
}
