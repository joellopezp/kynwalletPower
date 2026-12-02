import type {
  ConfirmRegistrationResult,
  NewAccount,
  RegistrationRequest,
  StartRegistrationResult,
} from '@/domain/registration';
import { toE164 } from '@/domain/phone';

/** Convierte una solicitud en la cuenta pendiente que devolvería el caso de uso real. */
export function toPending(request: RegistrationRequest): NewAccount {
  return {
    displayName: request.fullName.trim(),
    email: request.email.trim().toLowerCase(),
    phone: toE164(request.phone),
    password: request.password,
  };
}

/** Caso de uso "Crear cuenta" falso controlable desde las pruebas (análogo a authStub.ts). */
export function createStartRegistrationStub(result?: StartRegistrationResult) {
  let resolvePending: (() => void) | null = null;
  let deferred = false;
  const fn = vi.fn<(request: RegistrationRequest) => Promise<StartRegistrationResult>>(
    (request) =>
      new Promise<StartRegistrationResult>((resolve) => {
        const value = result ?? { kind: 'code-sent', pending: toPending(request) };
        if (deferred) {
          resolvePending = () => resolve(value);
        } else {
          resolve(value);
        }
      }),
  );
  return {
    startRegistration: fn,
    /** Las siguientes llamadas quedan pendientes hasta llamar a release(). */
    defer() {
      deferred = true;
    },
    release() {
      resolvePending?.();
    },
  };
}

/** Confirmación falsa: solo acepta 123456, como la simulación. */
export function createConfirmStub(result?: ConfirmRegistrationResult) {
  return vi.fn<(pending: NewAccount, code: string) => Promise<ConfirmRegistrationResult>>(
    async (pending, code) =>
      result ??
      (code === '123456' ? { kind: 'success', email: pending.email } : { kind: 'invalid-code' }),
  );
}

export function createResendStub(ok = true) {
  return vi.fn<(phone: string) => Promise<boolean>>(async () => ok);
}
