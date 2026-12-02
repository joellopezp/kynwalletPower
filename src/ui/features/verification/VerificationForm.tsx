import { useEffect, useRef, type FormEvent } from 'react';
import type { ConfirmRegistration } from '@/application/confirmRegistration';
import type { ResendCode } from '@/application/resendCode';
import { MESSAGES } from '@/domain/messages';
import { maskPhone } from '@/domain/phone';
import type { NewAccount } from '@/domain/registration';
import { CODE_LENGTH } from '@/domain/verification';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { TextField } from '@/ui/components/TextField/TextField';
import { useVerification } from './useVerification';
import styles from './VerificationForm.module.css';

type VerificationFormProps = {
  pending: NewAccount;
  confirmRegistration: ConfirmRegistration;
  resendCode: ResendCode;
  onVerified: (email: string) => void;
  onChangePhone: () => void;
};

/** m:ss para la cuenta regresiva del bloqueo. */
function formatMinutes(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

/**
 * Pantalla /verificacion (US6 · CR-01). Sin diseño en Figma: reutiliza los componentes, tokens
 * y la estructura del registro (FR-030).
 */
export function VerificationForm({
  pending,
  confirmRegistration,
  resendCode,
  onVerified,
  onChangePhone,
}: VerificationFormProps) {
  const { state, change, verify, resend } = useVerification({
    pending,
    confirmRegistration,
    resendCode,
    onVerified,
  });
  const codeRef = useRef<HTMLInputElement>(null);
  const locked = state.lockedForMs > 0;
  const resendSeconds = Math.ceil(state.resendInMs / 1000);

  // Tras un código incorrecto, el foco vuelve al campo vacío para reintentar.
  useEffect(() => {
    if (state.error) codeRef.current?.focus();
  }, [state.error]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!verify()) codeRef.current?.focus();
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Verifica tu celular</h1>
        <p className={styles.subtitle}>
          Ingresa el código de {CODE_LENGTH} dígitos que enviamos al{' '}
          <strong className={styles.phone}>{maskPhone(pending.phone)}</strong>
        </p>
      </div>

      <TextField
        label="Código de verificación"
        ref={codeRef}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="••••••"
        maxLength={CODE_LENGTH}
        className={styles.code}
        value={state.code}
        error={state.error ?? undefined}
        disabled={locked}
        onChange={(event) => change(event.target.value)}
      />

      {locked && (
        <Alert tone="error">
          {MESSAGES.CODE_LOCKED}
          <span className={styles.countdown}>
            Podrás intentarlo en {formatMinutes(state.lockedForMs)}
          </span>
        </Alert>
      )}

      {state.formError && <Alert tone="error">{state.formError}</Alert>}

      <Button
        type="submit"
        disabled={locked}
        loading={state.status !== 'idle'}
        loadingLabel="Verificando…"
      >
        Verificar
      </Button>

      <Button variant="secondary" disabled={state.resendInMs > 0} onClick={resend}>
        {state.resendInMs > 0 ? `Reenviar código en ${resendSeconds} s` : 'Reenviar código'}
      </Button>

      {state.notice && <Alert tone="info">{state.notice}</Alert>}

      <p className={styles.footer}>
        ¿Número equivocado?
        <Button variant="link" onClick={onChangePhone}>
          Cambiar celular
        </Button>
      </p>
    </form>
  );
}
