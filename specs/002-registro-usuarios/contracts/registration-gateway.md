# Contract: RegistrationGateway y caso de uso `register`

## Puerto (`src/application/ports/RegistrationGateway.ts`)

```ts
interface RegistrationGateway {
  register(account: NewAccount): Promise<RegistrationResult>;
}
```

- Recibe una cuenta ya validada y normalizada.
- DEBE responder `email-taken` si el correo ya existe (comparación sin mayúsculas ni espacios).
- DEBE responder `unavailable` ante cualquier fallo; NO DEBE lanzar excepciones al consumidor.

## Caso de uso (`src/application/register.ts`)

```ts
type Register = (request: RegistrationRequest) => Promise<RegistrationResult>;
function createRegister(gateway: RegistrationGateway): Register;
```

1. Ejecuta `validateRegistration`; si hay errores, responde `unavailable` sin llamar al puerto
   (defensa en profundidad: la UI ya valida antes, 5.1).
2. Construye `NewAccount` (nombre recortado, correo normalizado, contraseña sin cambios).
3. Delega en el puerto; si este lanza, responde `unavailable`.

## Adaptador (`src/infrastructure/InMemoryRegistrationGateway.ts`)

```ts
new InMemoryRegistrationGateway(accounts: DemoAccount[] | null, options?: { delayMs?: number })
```

- Espera `delayMs` (por defecto 1000 ms) para simular la red.
- `accounts === null` → `unavailable`.
- Correo existente → `email-taken`; si no, agrega la cuenta a la **misma** lista que usa
  `InMemoryAuthGateway` y responde `success` con el correo.

## Pruebas de contrato

- `InMemoryRegistrationGateway` y un doble de prueba cumplen las mismas reglas.
- Tras `register` exitoso, `InMemoryAuthGateway` con la misma lista autentica la cuenta nueva
  (FR-021).
