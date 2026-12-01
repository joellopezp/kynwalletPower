import type { DemoAccount } from './auth';

/** Datos que el usuario envía desde el formulario de registro (data-model.md). */
export type RegistrationRequest = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

/** Cuenta validada y normalizada; es la misma forma que usa el inicio de sesión (FR-021). */
export type NewAccount = DemoAccount;

export type RegistrationResult =
  { kind: 'success'; email: string } | { kind: 'email-taken' } | { kind: 'unavailable' };
