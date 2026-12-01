# Contract: verificación del celular (CR-01)

## Puerto `SmsGateway` (`src/application/ports/SmsGateway.ts`)

```ts
interface SmsGateway {
  sendCode(phone: string): Promise<void>;
  verifyCode(phone: string, code: string): Promise<boolean>;
}
```

- `phone` en formato `+51XXXXXXXXX`. Lanza si el envío falla (el caso de uso responde
  `unavailable`).
- `SimulatedSmsGateway`: `verifyCode` es `true` solo con `123456`; no registra el código.

## `RegistrationGateway` **[MODIFICA]**

```ts
checkAvailability(email: string, phone: string): Promise<'available' | 'email-taken' | 'phone-taken' | 'unavailable'>;
register(account: NewAccount): Promise<RegistrationResult>; // ahora también puede dar phone-taken
```

## Casos de uso

- `startRegistration(request)`: valida → normaliza → `checkAvailability` → `sendCode` →
  `code-sent` con la cuenta pendiente.
- `confirmRegistration(pending, code)`: `verifyCode` → si es `false`, `invalid-code` → si es
  `true`, `register(pending)`.
- `resendCode(phone)`: `sendCode`.

Ninguno lanza al consumidor: los fallos se convierten en `unavailable`.

## UI `/verificacion`

| Elemento | Rol / nombre | Comportamiento |
|---|---|---|
| Título | `heading` "Verifica tu celular" | Texto: "Ingresa el código de 6 dígitos que enviamos al +51 9•• ••• NNN" |
| Código | `textbox` "Código de verificación" | Solo dígitos, máximo 6, `autocomplete="one-time-code"`, `inputmode="numeric"` |
| Verificar | `button` "Verificar" | En curso: "Verificando…"; deshabilitado durante el bloqueo |
| Error | bajo el campo | "Ingresa el código de 6 dígitos" / "Código incorrecto. Te quedan N intentos." |
| Bloqueo | `alert` | "Intenta nuevamente en unos minutos" + "Podrás intentarlo en M:SS" |
| Reenviar | `button` "Reenviar código" | Deshabilitado con texto "Reenviar código en N s" durante 60 s; al reenviar, `status` "Te enviamos un nuevo código" |
| Cambiar celular | `button` "Cambiar celular" | Vuelve a `/registro` con el borrador |
