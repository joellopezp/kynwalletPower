import type { RegistrationGateway } from './ports/RegistrationGateway';
import type { SmsGateway } from './ports/SmsGateway';
import { createConfirmRegistration } from './confirmRegistration';
import { createResendCode } from './resendCode';
import { createStartRegistration } from './startRegistration';

const request = {
  fullName: '  Ana Pérez ',
  email: ' Ana@Example.test ',
  phone: '912 345 678',
  password: 'Secreto#2026 ',
  confirmPassword: 'Secreto#2026 ',
  acceptedTerms: true,
};

const pending = {
  displayName: 'Ana Pérez',
  email: 'ana@example.test',
  phone: '+51912345678',
  password: 'Secreto#2026 ',
};

function fakes(availability: Awaited<ReturnType<RegistrationGateway['checkAvailability']>>) {
  const registration = {
    checkAvailability: vi.fn().mockResolvedValue(availability),
    register: vi.fn().mockResolvedValue({ kind: 'success', email: pending.email }),
  } satisfies RegistrationGateway;
  const sms = {
    sendCode: vi.fn().mockResolvedValue(undefined),
    verifyCode: vi.fn(async (_phone: string, code: string) => code === '123456'),
  } satisfies SmsGateway;
  return { registration, sms };
}

describe('startRegistration · CR-01 (contracts/verification.md)', () => {
  it('FR-026: con datos válidos y libres envía el código y devuelve la cuenta pendiente', async () => {
    const { registration, sms } = fakes('available');
    const result = await createStartRegistration(registration, sms)(request);
    expect(registration.checkAvailability).toHaveBeenCalledWith('ana@example.test', '+51912345678');
    expect(sms.sendCode).toHaveBeenCalledWith('+51912345678');
    expect(result).toEqual({ kind: 'code-sent', pending });
  });

  it('FR-021 / SC-007: iniciar el registro NO crea la cuenta', async () => {
    const { registration, sms } = fakes('available');
    await createStartRegistration(registration, sms)(request);
    expect(registration.register).not.toHaveBeenCalled();
  });

  it.each(['email-taken', 'phone-taken', 'unavailable'] as const)(
    'FR-012 / FR-024: %s no envía el código',
    async (availability) => {
      const { registration, sms } = fakes(availability);
      const result = await createStartRegistration(registration, sms)(request);
      expect(result).toEqual({ kind: availability });
      expect(sms.sendCode).not.toHaveBeenCalled();
    },
  );

  it('FR-010: una solicitud inválida no llama a los puertos', async () => {
    const { registration, sms } = fakes('available');
    const result = await createStartRegistration(registration, sms)({ ...request, phone: '81' });
    expect(result).toEqual({ kind: 'unavailable' });
    expect(registration.checkAvailability).not.toHaveBeenCalled();
  });

  it('FR-020: si el envío del SMS falla responde unavailable', async () => {
    const { registration, sms } = fakes('available');
    sms.sendCode.mockRejectedValue(new Error('sms caído'));
    await expect(createStartRegistration(registration, sms)(request)).resolves.toEqual({
      kind: 'unavailable',
    });
  });
});

describe('confirmRegistration · CR-01', () => {
  it('US6-2: con el código correcto crea la cuenta', async () => {
    const { registration, sms } = fakes('available');
    const result = await createConfirmRegistration(registration, sms)(pending, '123456');
    expect(sms.verifyCode).toHaveBeenCalledWith('+51912345678', '123456');
    expect(registration.register).toHaveBeenCalledWith(pending);
    expect(result).toEqual({ kind: 'success', email: pending.email });
  });

  it('US6-4 / SC-007: con un código incorrecto no crea la cuenta', async () => {
    const { registration, sms } = fakes('available');
    const result = await createConfirmRegistration(registration, sms)(pending, '111111');
    expect(result).toEqual({ kind: 'invalid-code' });
    expect(registration.register).not.toHaveBeenCalled();
  });

  it('si la verificación falla por error técnico responde unavailable', async () => {
    const { registration, sms } = fakes('available');
    sms.verifyCode.mockRejectedValue(new Error('x'));
    await expect(createConfirmRegistration(registration, sms)(pending, '123456')).resolves.toEqual({
      kind: 'unavailable',
    });
  });
});

describe('resendCode · CR-01', () => {
  it('US6-7: reenvía el código al mismo celular', async () => {
    const { sms } = fakes('available');
    await expect(createResendCode(sms)(pending.phone)).resolves.toBe(true);
    expect(sms.sendCode).toHaveBeenCalledWith(pending.phone);
  });

  it('si el reenvío falla devuelve false sin lanzar', async () => {
    const { sms } = fakes('available');
    sms.sendCode.mockRejectedValue(new Error('x'));
    await expect(createResendCode(sms)(pending.phone)).resolves.toBe(false);
  });
});
