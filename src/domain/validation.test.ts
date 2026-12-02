import { MESSAGES } from './messages';
import { normalizeEmail, validateCredentials, validateRegistration } from './validation';

describe('normalizeEmail', () => {
  it('US1-3: recorta espacios periféricos y convierte a minúsculas', () => {
    expect(normalizeEmail('  Demo@Example.COM ')).toBe('demo@example.com');
  });

  it('no altera el contenido interior', () => {
    expect(normalizeEmail('a.b+c@d.com')).toBe('a.b+c@d.com');
  });
});

describe('validateCredentials (data-model.md)', () => {
  const valid = { email: 'ana@example.test', password: 'secreto-123' };

  it('credenciales válidas → {}', () => {
    expect(validateCredentials(valid)).toEqual({});
  });

  it.each(['', '   '])('correo vacío tras trim (%j) → EMAIL_REQUIRED', (email) => {
    expect(validateCredentials({ ...valid, email }).email).toBe(MESSAGES.EMAIL_REQUIRED);
  });

  it.each(['usuario@', 'usuario.com', 'a@b.c', 'a b@c.com'])(
    'US3-2: correo sin formato válido (%s) → EMAIL_INVALID',
    (email) => {
      expect(validateCredentials({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
    },
  );

  it('correo de > 254 caracteres → EMAIL_INVALID', () => {
    const email = `${'a'.repeat(245)}@example.test`;
    expect(email.length).toBeGreaterThan(254);
    expect(validateCredentials({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
  });

  it('acepta el correo con espacios periféricos', () => {
    expect(validateCredentials({ ...valid, email: '  Ana@Example.test ' })).toEqual({});
  });

  it('contraseña vacía → PASSWORD_REQUIRED', () => {
    expect(validateCredentials({ ...valid, password: '' }).password).toBe(
      MESSAGES.PASSWORD_REQUIRED,
    );
  });

  it('US3-3: contraseña de < 8 caracteres → PASSWORD_TOO_SHORT', () => {
    expect(validateCredentials({ ...valid, password: '1234567' }).password).toBe(
      MESSAGES.PASSWORD_TOO_SHORT,
    );
  });

  it('contraseña de > 128 caracteres → PASSWORD_TOO_LONG', () => {
    expect(validateCredentials({ ...valid, password: 'x'.repeat(129) }).password).toBe(
      MESSAGES.PASSWORD_TOO_LONG,
    );
  });

  it('la contraseña no se recorta: 7 caracteres + espacios cuenta los espacios', () => {
    expect(validateCredentials({ ...valid, password: ' 123456 ' })).toEqual({});
    expect(validateCredentials({ ...valid, password: '        ' })).toEqual({});
  });
});

describe('validateRegistration (data-model.md · RegistrationRequest)', () => {
  const valid = {
    fullName: 'Ana Pérez',
    email: 'ana@example.test',
    phone: '912 345 678',
    password: 'Secreto#2026',
    confirmPassword: 'Secreto#2026',
    acceptedTerms: true,
  };

  it('solicitud válida → {}', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it('FR-003: todo vacío → un mensaje por campo', () => {
    const errors = validateRegistration({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    });
    expect(errors).toEqual({
      fullName: MESSAGES.NAME_REQUIRED,
      email: MESSAGES.EMAIL_REQUIRED,
      phone: MESSAGES.PHONE_REQUIRED,
      password: MESSAGES.PASSWORD_REQUIRED,
      confirmPassword: MESSAGES.CONFIRM_REQUIRED,
      acceptedTerms: MESSAGES.TERMS_REQUIRED,
    });
  });

  it('US2-2: nombre compuesto solo por espacios → NAME_REQUIRED', () => {
    expect(validateRegistration({ ...valid, fullName: '    ' }).fullName).toBe(
      MESSAGES.NAME_REQUIRED,
    );
  });

  it('FR-007: nombre de > 80 caracteres tras recortar → NAME_TOO_LONG', () => {
    expect(validateRegistration({ ...valid, fullName: 'a'.repeat(81) }).fullName).toBe(
      MESSAGES.NAME_TOO_LONG,
    );
    expect(validateRegistration({ ...valid, fullName: `  ${'a'.repeat(80)}  ` })).toEqual({});
  });

  it('FR-004: mismo criterio de correo que el login', () => {
    expect(validateRegistration({ ...valid, email: 'usuario@' }).email).toBe(
      MESSAGES.EMAIL_INVALID,
    );
    expect(validateRegistration({ ...valid, email: '  ANA@Example.test ' })).toEqual({});
  });

  it('FR-005 [MODIFICA · CR-01]: aplica la política de registro, no la del login', () => {
    const loginValid = { ...valid, password: 'secreto-123', confirmPassword: 'secreto-123' };
    expect(validateRegistration(loginValid).password).toBe(MESSAGES.PASSWORD_NEEDS_UPPER);
    const short = { ...valid, password: 'Ab1#', confirmPassword: 'Ab1#' };
    expect(validateRegistration(short).password).toBe(MESSAGES.PASSWORD_MIN_10);
  });

  it('FR-023 [AGREGA · CR-01]: celular inválido → PHONE_INVALID', () => {
    expect(validateRegistration({ ...valid, phone: '812345678' }).phone).toBe(
      MESSAGES.PHONE_INVALID,
    );
  });

  it('FR-006: confirmación vacía → CONFIRM_REQUIRED; distinta → PASSWORD_MISMATCH', () => {
    expect(validateRegistration({ ...valid, confirmPassword: '' }).confirmPassword).toBe(
      MESSAGES.CONFIRM_REQUIRED,
    );
    expect(validateRegistration({ ...valid, confirmPassword: 'otra-cosa' }).confirmPassword).toBe(
      MESSAGES.PASSWORD_MISMATCH,
    );
  });

  it('FR-006: la confirmación no se recorta', () => {
    expect(
      validateRegistration({ ...valid, confirmPassword: ' Secreto#2026 ' }).confirmPassword,
    ).toBe(MESSAGES.PASSWORD_MISMATCH);
  });

  it('FR-003: términos sin aceptar → TERMS_REQUIRED', () => {
    expect(validateRegistration({ ...valid, acceptedTerms: false }).acceptedTerms).toBe(
      MESSAGES.TERMS_REQUIRED,
    );
  });
});
