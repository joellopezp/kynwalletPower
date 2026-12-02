/** Textos visibles para el usuario. Fuente única (Constitución, Principio IV). */
export const MESSAGES = {
  EMAIL_REQUIRED: 'Ingresa tu correo electrónico',
  EMAIL_INVALID: 'Ingresa un correo electrónico válido',
  PASSWORD_REQUIRED: 'Ingresa tu contraseña',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres',
  PASSWORD_TOO_LONG: 'La contraseña no puede superar 128 caracteres',
  INVALID_CREDENTIALS: 'Correo o contraseña incorrectos',
  UNAVAILABLE: 'Servicio de acceso no disponible. Intenta más tarde.',
  FEATURE_UNAVAILABLE: 'Función no disponible en esta demostración',
  NAME_REQUIRED: 'Ingresa tu nombre completo',
  NAME_TOO_LONG: 'El nombre no puede superar 80 caracteres',
  CONFIRM_REQUIRED: 'Confirma tu contraseña',
  PASSWORD_MISMATCH: 'Las contraseñas no coinciden',
  TERMS_REQUIRED: 'Debes aceptar los términos y condiciones',
  EMAIL_TAKEN: 'Ya existe una cuenta con este correo',
  REGISTER_UNAVAILABLE: 'No pudimos crear tu cuenta. Intenta más tarde.',
  REGISTER_SUCCESS: 'Tu cuenta se creó con éxito. Inicia sesión para continuar.',
  COMING_SOON: 'Próximamente',
  // CR-01: verificación del celular
  PASSWORD_MIN_10: 'La contraseña debe tener al menos 10 caracteres',
  PASSWORD_NEEDS_UPPER: 'Incluye al menos una mayúscula',
  PASSWORD_NEEDS_NUMBER: 'Incluye al menos un número',
  PASSWORD_NEEDS_SYMBOL: 'Incluye al menos un símbolo',
  PHONE_REQUIRED: 'Ingresa tu celular',
  PHONE_INVALID: 'Ingresa un celular válido de 9 dígitos que empiece en 9',
  PHONE_TAKEN: 'Ya existe una cuenta con este celular',
  CODE_FORMAT: 'Ingresa el código de 6 dígitos',
  CODE_LOCKED: 'Intenta nuevamente en unos minutos',
  CODE_RESENT: 'Te enviamos un nuevo código',
  VERIFY_UNAVAILABLE: 'No pudimos verificar el código. Intenta más tarde.',
} as const;

/** US6-4: mensaje de código incorrecto con los intentos restantes. */
export function wrongCodeMessage(attemptsLeft: number): string {
  const plural = attemptsLeft === 1 ? 'intento' : 'intentos';
  return `Código incorrecto. Te quedan ${attemptsLeft} ${plural}.`;
}
