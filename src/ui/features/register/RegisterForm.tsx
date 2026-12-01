import { useRef, type FormEvent, type RefObject } from 'react';
import type { Register } from '@/application/register';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import type { Field } from './registerReducer';
import { useRegisterForm } from './useRegisterForm';
import styles from './RegisterForm.module.css';

type RegisterFormProps = {
  register: Register;
  onRegistered: (email: string) => void;
  onGoToLogin: () => void;
};

/** Orden visual de los campos: define a cuál va el foco tras un envío con errores (R3). */
const FOCUS_ORDER: readonly Field[] = [
  'fullName',
  'email',
  'password',
  'confirmPassword',
  'acceptedTerms',
];

export function RegisterForm({ register, onRegistered, onGoToLogin }: RegisterFormProps) {
  const { state, change, toggleTerms, blur, showNotice, submit } = useRegisterForm(
    register,
    onRegistered,
  );
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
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
      password: passwordRef,
      confirmPassword: confirmPasswordRef,
      acceptedTerms: acceptedTermsRef,
    };
    refs[firstInvalid].current?.focus();
  };

  // FR-015: el registro con Google o Apple llegará más adelante.
  const comingSoon = () => showNotice(MESSAGES.COMING_SOON);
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
          placeholder="Ej. Diego Martínez"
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

        <PasswordField
          label="Contraseña"
          ref={passwordRef}
          name="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          value={values.password}
          error={fieldErrors.password}
          onChange={(event) => change('password', event.target.value)}
          onBlur={() => blur('password')}
        />

        <PasswordField
          label="Confirmar contraseña"
          ref={confirmPasswordRef}
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repite tu contraseña"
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

      <Divider>o regístrate con</Divider>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={comingSoon} />
        <SocialButton provider="Apple" onClick={comingSoon} />
      </div>

      {state.notice && <Alert tone="info">{state.notice}</Alert>}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button variant="link" onClick={onGoToLogin}>
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
