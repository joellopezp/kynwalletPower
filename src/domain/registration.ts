import type { DemoAccount } from './auth';

/** Datos que el usuario envía desde el formulario de registro (data-model.md). */
export type RegistrationRequest = {
  fullName: string;
  email: string;
  /** Celular sin prefijo, tal como lo escribe el usuario (CR-01, FR-023). */
  phone: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

/** Cuenta validada y normalizada; es la misma forma que usa el inicio de sesión (FR-021). */
export type NewAccount = DemoAccount & { phone: string };

export type RegistrationResult =
  | { kind: 'success'; email: string }
  | { kind: 'email-taken' }
  | { kind: 'phone-taken' }
  | { kind: 'unavailable' };

/** Disponibilidad de correo y celular antes de enviar el código (FR-012, FR-024). */
export type Availability = 'available' | 'email-taken' | 'phone-taken' | 'unavailable';

/** Resultado de "Crear cuenta" en CR-01: aún no crea la cuenta (FR-021, FR-026). */
export type StartRegistrationResult =
  | { kind: 'code-sent'; pending: NewAccount }
  | { kind: 'email-taken' }
  | { kind: 'phone-taken' }
  | { kind: 'unavailable' };

/** Resultado de verificar el código (US6). */
export type ConfirmRegistrationResult = RegistrationResult | { kind: 'invalid-code' };
