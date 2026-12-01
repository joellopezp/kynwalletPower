import type { DemoAccount } from '@/domain/auth';
import { TEST_ACCOUNT } from '@/test/fixtures';
import { InMemoryAuthGateway } from './InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

const NEW_ACCOUNT: DemoAccount = {
  email: 'nuevo@example.test',
  password: 'nueva-clave-01',
  displayName: 'Cliente Nuevo',
};

describe('InMemoryRegistrationGateway (contracts/registration-gateway.md)', () => {
  it('FR-020: sin configuración de cuentas responde unavailable', async () => {
    const gateway = new InMemoryRegistrationGateway(null, { delayMs: 0 });
    await expect(gateway.register(NEW_ACCOUNT)).resolves.toEqual({ kind: 'unavailable' });
  });

  it('FR-012: un correo existente (sin distinguir mayúsculas) responde email-taken', async () => {
    const accounts = [TEST_ACCOUNT];
    const gateway = new InMemoryRegistrationGateway(accounts, { delayMs: 0 });
    const result = await gateway.register({
      ...NEW_ACCOUNT,
      email: TEST_ACCOUNT.email.toUpperCase(),
    });
    expect(result).toEqual({ kind: 'email-taken' });
    expect(accounts).toHaveLength(1);
  });

  it('US1-1: un correo nuevo responde success y queda en la lista', async () => {
    const accounts = [TEST_ACCOUNT];
    const gateway = new InMemoryRegistrationGateway(accounts, { delayMs: 0 });
    await expect(gateway.register(NEW_ACCOUNT)).resolves.toEqual({
      kind: 'success',
      email: NEW_ACCOUNT.email,
    });
    expect(accounts).toContainEqual(NEW_ACCOUNT);
  });

  it('FR-021: la cuenta creada sirve para iniciar sesión con la misma lista', async () => {
    const accounts = [TEST_ACCOUNT];
    await new InMemoryRegistrationGateway(accounts, { delayMs: 0 }).register(NEW_ACCOUNT);
    const auth = new InMemoryAuthGateway(accounts, { delayMs: 0 });
    await expect(
      auth.authenticate({ email: NEW_ACCOUNT.email, password: NEW_ACCOUNT.password }),
    ).resolves.toEqual({ kind: 'success', displayName: NEW_ACCOUNT.displayName });
  });

  it('simula la espera de red con el retraso por defecto', async () => {
    vi.useFakeTimers();
    try {
      const promise = new InMemoryRegistrationGateway([]).register(NEW_ACCOUNT);
      await vi.advanceTimersByTimeAsync(1000);
      await expect(promise).resolves.toEqual({ kind: 'success', email: NEW_ACCOUNT.email });
    } finally {
      vi.useRealTimers();
    }
  });
});
