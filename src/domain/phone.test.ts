import { MESSAGES } from './messages';
import { maskPhone, normalizePhone, PHONE_PREFIX, toE164, validatePhone } from './phone';

describe('phone · FR-022 y FR-023 [AGREGA · CR-01]', () => {
  it('FR-022: el prefijo por defecto es +51', () => {
    expect(PHONE_PREFIX).toBe('+51');
  });

  it('caso borde: ignora espacios y guiones', () => {
    expect(normalizePhone(' 912 345-678 ')).toBe('912345678');
  });

  it('FR-023: 9 dígitos que empiezan en 9 → válido', () => {
    expect(validatePhone('912345678')).toBeUndefined();
    expect(validatePhone('912 345 678')).toBeUndefined();
  });

  it('US2-1: vacío o solo espacios → PHONE_REQUIRED', () => {
    expect(validatePhone('')).toBe(MESSAGES.PHONE_REQUIRED);
    expect(validatePhone('   ')).toBe(MESSAGES.PHONE_REQUIRED);
  });

  it.each(['812345678', '91234', '9123456789', '91234567a', '+51912345678'])(
    'US2-11: %s → PHONE_INVALID',
    (value) => {
      expect(validatePhone(value)).toBe(MESSAGES.PHONE_INVALID);
    },
  );

  it('toE164 agrega el prefijo', () => {
    expect(toE164('912 345 678')).toBe('+51912345678');
  });

  it('US6-1: maskPhone oculta los dígitos centrales', () => {
    expect(maskPhone('+51912345678')).toBe('+51 9•• ••• 678');
  });
});
