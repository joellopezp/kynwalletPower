import type { LoginCredentials } from './auth';
import { MESSAGES } from './messages';
import { passwordPolicyError } from './password';
import { validatePhone } from './phone';
import type { RegistrationRequest } from './registration';

export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 80;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type CredentialErrors = Partial<Record<keyof LoginCredentials, string>>;

/** Normaliza un correo para validarlo y compararlo: sin espacios periféricos y en minúsculas. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(normalized);
}

export function isValidPasswordLength(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH;
}

function validateEmail(email: string): string | undefined {
  if (normalizeEmail(email) === '') return MESSAGES.EMAIL_REQUIRED;
  if (!isValidEmail(email)) return MESSAGES.EMAIL_INVALID;
  return undefined;
}

function validatePassword(password: string): string | undefined {
  // La contraseña se valida sin recortar (FR-004).
  if (password === '') return MESSAGES.PASSWORD_REQUIRED;
  if (password.length < PASSWORD_MIN_LENGTH) return MESSAGES.PASSWORD_TOO_SHORT;
  if (password.length > PASSWORD_MAX_LENGTH) return MESSAGES.PASSWORD_TOO_LONG;
  return undefined;
}

/** Reglas de FR-003 y FR-004. Devuelve {} si las credenciales son válidas. */
export function validateCredentials({ email, password }: LoginCredentials): CredentialErrors {
  const errors: CredentialErrors = {};
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  return errors;
}

export type RegistrationErrors = Partial<Record<keyof RegistrationRequest, string>>;

function validateFullName(fullName: string): string | undefined {
  const name = fullName.trim();
  if (name === '') return MESSAGES.NAME_REQUIRED;
  if (name.length > NAME_MAX_LENGTH) return MESSAGES.NAME_TOO_LONG;
  return undefined;
}

function validateConfirmation(password: string, confirmPassword: string): string | undefined {
  // Como la contraseña, la confirmación se compara sin recortar (FR-006).
  if (confirmPassword === '') return MESSAGES.CONFIRM_REQUIRED;
  if (confirmPassword !== password) return MESSAGES.PASSWORD_MISMATCH;
  return undefined;
}

/**
 * Reglas del registro (FR-003 a FR-007, FR-023). Reutiliza la regla de correo del login
 * (research.md R2); la contraseña usa la política del registro de CR-01 (FR-005, R12).
 * Devuelve {} si la solicitud es válida.
 */
export function validateRegistration(request: RegistrationRequest): RegistrationErrors {
  const candidates: RegistrationErrors = {
    fullName: validateFullName(request.fullName),
    email: validateEmail(request.email),
    phone: validatePhone(request.phone),
    password: passwordPolicyError(request.password),
    confirmPassword: validateConfirmation(request.password, request.confirmPassword),
    acceptedTerms: request.acceptedTerms ? undefined : MESSAGES.TERMS_REQUIRED,
  };
  const errors: RegistrationErrors = {};
  for (const [field, message] of Object.entries(candidates) as [
    keyof RegistrationRequest,
    string | undefined,
  ][]) {
    if (message) errors[field] = message;
  }
  return errors;
}
