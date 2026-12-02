import { useRef, type FormEvent, type RefObject } from 'react';
import type { StartRegistration } from '@/application/startRegistration';
import { MESSAGES } from '@/domain/messages';
import { PHONE_PREFIX } from '@/domain/phone';
import type { NewAccount } from '@/domain/registration';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { TextField } from '@/ui/components/TextField/TextField';
import { PasswordStrength } from './PasswordStrength';
import type { Field, RegisterDraft } from './registerReducer';
import { useRegisterForm } from './useRegisterForm';
import styles from './RegisterForm.module.css';

type RegisterFormProps = {
  startRegistration: StartRegistration;
  onCodeSent: (pending: NewAccount) => void;
  onGoToLogin: () => void;
  /** Datos previos al volver desde /verificacion con "Cambiar celular" (FR-032). */
  draft?: RegisterDraft;
};

/** Orden visual de los campos: define a cuál va el foco tras un envío con errores (R3). */
const FOCUS_ORDER: readonly Field[] = [
  'fullName',
  'email',
  'phone',
  'password',
  'confirmPassword',
  'acceptedTerms',
];

export function RegisterForm({
  startRegistration,
  onCodeSent,
  onGoToLogin,
  draft,
}: RegisterFormProps) {
  const { state, change, toggleTerms, blur, submit } = useRegisterForm(
    startRegistration,
    onCodeSent,
    draft,
  );
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const acceptedTermsRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = submit();
    // FR-009: el foco va al primer campo con error.
    const firstInvalid = FOCUS_ORDER.find((field) => errors[field]);
    if (!firstInvalid) return;
    const refs: Record<Field, RefObject<HTMLInputElement | null>> = {
      fullName: fullNameRef,
      email: emailRef,
      phone: phoneRef,
      password: passwordRef,
      confirmPassword: confirmPasswordRef,
      acceptedTerms: acceptedTermsRef,
    };
    refs[firstInvalid].current?.focus();
  };

  const { values, fieldErrors } = state;

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Crea tu cuenta</h1>
        <p className={styles.subtitle}>Completa tus datos para comenzar</p>
      </div>

      <div className={styles.fields}>
        <TextField
          label="Nombre completo"
          ref={fullNameRef}
          name="fullName"
          autoComplete="name"
          placeholder="Ej: Diego Martínez"
          value={values.fullName}
          error={fieldErrors.fullName}
          onChange={(event) => change('fullName', event.target.value)}
          onBlur={() => blur('fullName')}
        />

        <TextField
          label="Correo electrónico"
          ref={emailRef}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          value={values.email}
          error={fieldErrors.email}
          onChange={(event) => change('email', event.target.value)}
          onBlur={() => blur('email')}
        />

        {/* CR-01 · FR-022, FR-023: celular con prefijo de país. */}
        <TextField
          label="Celular"
          ref={phoneRef}
          type="tel"
          inputMode="numeric"
          name="phone"
          autoComplete="tel-national"
          placeholder="912 345 678"
          startAdornment={PHONE_PREFIX}
          value={values.phone}
          error={fieldErrors.phone}
          onChange={(event) => change('phone', event.target.value)}
          onBlur={() => blur('phone')}
        />

        <PasswordField
          label="Contraseña"
          ref={passwordRef}
          name="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.password}
          error={fieldErrors.password}
          onChange={(event) => change('password', event.target.value)}
          onBlur={() => blur('password')}
        />
        <PasswordStrength password={values.password} />

        <PasswordField
          label="Confirmar contraseña"
          ref={confirmPasswordRef}
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.confirmPassword}
          error={fieldErrors.confirmPassword}
          onChange={(event) => change('confirmPassword', event.target.value)}
          onBlur={() => blur('confirmPassword')}
        />
      </div>

      <Checkbox
        ref={acceptedTermsRef}
        label={
          <>
            Acepto los <strong>términos y condiciones</strong>
          </>
        }
        checked={values.acceptedTerms}
        error={fieldErrors.acceptedTerms}
        onChange={toggleTerms}
      />

      {state.formError && <Alert tone="error">{MESSAGES.REGISTER_UNAVAILABLE}</Alert>}

      <Button type="submit" loading={state.status !== 'editing'} loadingLabel="Creando cuenta…">
        Crear cuenta
      </Button>

      {/* CR-01 · FR-015 [ELIMINA]: sin registro con Google ni Apple en esta versión. */}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button variant="link" onClick={onGoToLogin}>
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
