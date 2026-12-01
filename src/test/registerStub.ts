import type { RegistrationRequest, RegistrationResult } from '@/domain/registration';

/** Caso de uso de registro falso controlable desde las pruebas (análogo a authStub.ts). */
export function createRegisterStub(result?: RegistrationResult) {
  let resolvePending: (() => void) | null = null;
  let deferred = false;
  const fn = vi.fn<(request: RegistrationRequest) => Promise<RegistrationResult>>(
    (request) =>
      new Promise<RegistrationResult>((resolve) => {
        const value = result ?? { kind: 'success', email: request.email.trim().toLowerCase() };
        if (deferred) {
          resolvePending = () => resolve(value);
        } else {
          resolve(value);
        }
      }),
  );
  return {
    register: fn,
    /** Las siguientes llamadas quedan pendientes hasta llamar a release(). */
    defer() {
      deferred = true;
    },
    release() {
      resolvePending?.();
    },
  };
}
