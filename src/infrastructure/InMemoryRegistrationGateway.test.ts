import type { DemoAccount } from '@/domain/auth';
import type { NewAccount } from '@/domain/registration';
import { TEST_ACCOUNT } from '@/test/fixtures';
import { InMemoryAuthGateway } from './InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

const NEW_ACCOUNT: NewAccount = {
  email: 'nuevo@example.test',
  password: 'Nueva#clave01',
  displayName: 'Cliente Nuevo',
  phone: '+51912345678',
};

const WITH_PHONE: DemoAccount = { ...TEST_ACCOUNT, phone: '+51987654321' };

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

  it('FR-024 [AGREGA · CR-01]: un celular existente responde phone-taken al registrar', async () => {
    const accounts = [WITH_PHONE];
    const gateway = new InMemoryRegistrationGateway(accounts, { delayMs: 0 });
    const result = await gateway.register({ ...NEW_ACCOUNT, phone: WITH_PHONE.phone ?? '' });
    expect(result).toEqual({ kind: 'phone-taken' });
    expect(accounts).toHaveLength(1);
  });

  describe('checkAvailability · CR-01', () => {
    const gateway = new InMemoryRegistrationGateway([WITH_PHONE], { delayMs: 0 });

    it('correo y celular libres → available', async () => {
      await expect(gateway.checkAvailability(NEW_ACCOUNT.email, NEW_ACCOUNT.phone)).resolves.toBe(
        'available',
      );
    });

    it('FR-012: correo existente → email-taken', async () => {
      await expect(
        gateway.checkAvailability(TEST_ACCOUNT.email.toUpperCase(), NEW_ACCOUNT.phone),
      ).resolves.toBe('email-taken');
    });

    it('FR-024: celular existente → phone-taken', async () => {
      await expect(gateway.checkAvailability(NEW_ACCOUNT.email, '+51987654321')).resolves.toBe(
        'phone-taken',
      );
    });

    it('sin configuración → unavailable', async () => {
      const empty = new InMemoryRegistrationGateway(null, { delayMs: 0 });
      await expect(empty.checkAvailability(NEW_ACCOUNT.email, NEW_ACCOUNT.phone)).resolves.toBe(
        'unavailable',
      );
    });
  });
});
