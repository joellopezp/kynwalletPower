import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { Register } from '@/application/register';
import { validateRegistration } from '@/domain/validation';
import {
  initialRegisterState,
  registerReducer,
  type Field,
  type FieldErrors,
  type TextField,
} from './registerReducer';

export function useRegisterForm(register: Register, onRegistered: (email: string) => void) {
  const [state, dispatch] = useReducer(registerReducer, initialRegisterState);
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

  const showNotice = useCallback(
    (message: string) => dispatch({ type: 'showNotice', message }),
    [],
  );

  /** Valida y, si procede, registra. Devuelve los errores para que la vista gestione el foco. */
  const submit = useCallback((): FieldErrors => {
    // FR-011: un solo registro en curso.
    if (inFlight.current) return {};
    const errors = validateRegistration(state.values);
    dispatch({ type: 'submit' });
    if (Object.keys(errors).length > 0) return errors;

    inFlight.current = true;
    void register(state.values).then((result) => {
      inFlight.current = false;
      if (!mounted.current) return;
      dispatch({ type: 'result', result });
      if (result.kind === 'success') onRegistered(result.email);
    });
    return {};
  }, [register, onRegistered, state.values]);

  return { state, change, toggleTerms, blur, showNotice, submit };
}
