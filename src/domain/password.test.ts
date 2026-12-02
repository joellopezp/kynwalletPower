import { MESSAGES } from './messages';
import { passwordPolicyError, passwordStrength } from './password';

describe('passwordPolicyError · FR-005 [MODIFICA · CR-01]', () => {
  it('FR-005: contraseña que cumple todo → undefined', () => {
    expect(passwordPolicyError('Clave#2026x')).toBeUndefined();
  });

  it('FR-005: vacía → PASSWORD_REQUIRED', () => {
    expect(passwordPolicyError('')).toBe(MESSAGES.PASSWORD_REQUIRED);
  });

  it('US2-4: menos de 10 caracteres → PASSWORD_MIN_10', () => {
    expect(passwordPolicyError('Ab1#xyzw')).toBe(MESSAGES.PASSWORD_MIN_10);
  });

  it('US2-4: sin mayúscula → PASSWORD_NEEDS_UPPER', () => {
    expect(passwordPolicyError('clave#2026x')).toBe(MESSAGES.PASSWORD_NEEDS_UPPER);
  });

  it('US2-4: sin número → PASSWORD_NEEDS_NUMBER', () => {
    expect(passwordPolicyError('Clave#abcdx')).toBe(MESSAGES.PASSWORD_NEEDS_NUMBER);
  });

  it('caso borde: 10+ caracteres sin símbolo → PASSWORD_NEEDS_SYMBOL', () => {
    expect(passwordPolicyError('Clave123456')).toBe(MESSAGES.PASSWORD_NEEDS_SYMBOL);
  });

  it('más de 128 caracteres → PASSWORD_TOO_LONG', () => {
    expect(passwordPolicyError(`A1#${'x'.repeat(126)}`)).toBe(MESSAGES.PASSWORD_TOO_LONG);
  });

  it('un espacio cuenta como símbolo y no se recorta', () => {
    expect(passwordPolicyError('Clave 123456')).toBeUndefined();
  });

  it('letras acentuadas cuentan como letras, no como símbolo', () => {
    expect(passwordPolicyError('Ñandú123456')).toBe(MESSAGES.PASSWORD_NEEDS_SYMBOL);
  });
});

describe('passwordStrength · FR-025 [AGREGA · CR-01]', () => {
  it('vacía → null (sin indicador)', () => {
    expect(passwordStrength('')).toBeNull();
  });

  it.each([
    ['abc', 'weak'],
    ['abcdefghij', 'weak'],
    ['Abcdefghij', 'weak'],
    ['Abcdefghi1', 'medium'],
    ['abcdefgh1#', 'medium'],
    ['Abcdefgh1#', 'strong'],
  ])('US2-13: %s → %s', (value, expected) => {
    expect(passwordStrength(value)).toBe(expected);
  });

  it('Fuerte equivale a cumplir la política (Clarificación CR-01)', () => {
    for (const value of ['Abcdefgh1#', 'Clave#2026x', 'Abcdefghi1', 'abc']) {
      expect(passwordStrength(value) === 'strong').toBe(passwordPolicyError(value) === undefined);
    }
  });
});
