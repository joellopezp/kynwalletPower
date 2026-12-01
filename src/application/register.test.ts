import type { RegistrationGateway } from './ports/RegistrationGateway';
import { createRegister } from './register';

const valid = {
  fullName: '  Ana Pérez ',
  email: ' Ana@Example.test ',
  password: ' secreto-123 ',
  confirmPassword: ' secreto-123 ',
  acceptedTerms: true,
};

function gatewayReturning(result: Awaited<ReturnType<RegistrationGateway['register']>>) {
  return { register: vi.fn().mockResolvedValue(result) } satisfies RegistrationGateway;
}

describe('createRegister (contracts/registration-gateway.md)', () => {
  it('US1-3/US1-4: delega con nombre y correo normalizados y la contraseña sin cambios', async () => {
    const gateway = gatewayReturning({ kind: 'success', email: 'ana@example.test' });
    const result = await createRegister(gateway)(valid);
    expect(gateway.register).toHaveBeenCalledWith({
      displayName: 'Ana Pérez',
      email: 'ana@example.test',
      password: ' secreto-123 ',
    });
    expect(result).toEqual({ kind: 'success', email: 'ana@example.test' });
  });

  it('FR-010: no llama al puerto si la solicitud es inválida', async () => {
    const gateway = gatewayReturning({ kind: 'success', email: 'x@y.co' });
    const result = await createRegister(gateway)({ ...valid, acceptedTerms: false });
    expect(gateway.register).not.toHaveBeenCalled();
    expect(result).toEqual({ kind: 'unavailable' });
  });

  it('FR-012: propaga email-taken', async () => {
    const gateway = gatewayReturning({ kind: 'email-taken' });
    await expect(createRegister(gateway)(valid)).resolves.toEqual({ kind: 'email-taken' });
  });

  it('FR-020: si el puerto lanza una excepción devuelve unavailable', async () => {
    const gateway: RegistrationGateway = { register: vi.fn().mockRejectedValue(new Error('x')) };
    await expect(createRegister(gateway)(valid)).resolves.toEqual({ kind: 'unavailable' });
  });
});
