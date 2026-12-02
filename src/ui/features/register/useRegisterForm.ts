import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { StartRegistration } from '@/application/startRegistration';
import type { NewAccount } from '@/domain/registration';
import { validateRegistration } from '@/domain/validation';
import {
  createInitialRegisterState,
  registerReducer,
  type Field,
  type FieldErrors,
  type RegisterDraft,
  type TextField,
} from './registerReducer';

export function useRegisterForm(
  startRegistration: StartRegistration,
  onCodeSent: (pending: NewAccount) => void,
  draft?: RegisterDraft,
) {
  const [state, dispatch] = useReducer(registerReducer, draft, createInitialRegisterState);
  const inFlight = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const change = useCallback((field: TextField, value: string) => {
    dispatch({ type: 'change', field, value });
  }, []);

  const toggleTerms = useCallback((checked: boolean) => {
    dispatch({ type: 'toggleTerms', checked });
  }, []);

  const blur = useCallback((field: Field) => dispatch({ type: 'blur', field }), []);

  /** Valida y, si procede, inicia el registro. Devuelve los errores para gestionar el foco. */
  const submit = useCallback((): FieldErrors => {
    // FR-011: un solo envío en curso.
    if (inFlight.current) return {};
    const errors = validateRegistration(state.values);
    dispatch({ type: 'submit' });
    if (Object.keys(errors).length > 0) return errors;

    inFlight.current = true;
    void startRegistration(state.values).then((result) => {
      inFlight.current = false;
      if (!mounted.current) return;
      dispatch({ type: 'result', result });
      // CR-01 (FR-026): la cuenta se crea después de verificar el celular.
      if (result.kind === 'code-sent') onCodeSent(result.pending);
    });
    return {};
  }, [startRegistration, onCodeSent, state.values]);

  return { state, change, toggleTerms, blur, submit };
}
