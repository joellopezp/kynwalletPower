# Implementation Plan: Pantalla de Registro de Usuarios de KynWallet

**Branch**: `feature/registro-joel-lopez` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registro-usuarios/spec.md`

## Summary

Pantalla de registro solo-cliente de KynWallet, fiel al frame de Figma `04 · Registro` (nodo
`31:2`), construida sobre el stack, la arquitectura y los componentes de `001-login-billetera`.
El usuario ingresa nombre completo, correo, contraseña y confirmación, acepta los términos y crea
una cuenta que queda disponible en memoria para iniciar sesión mientras la página siga abierta.
Tras el registro se navega a `/login` con un aviso de éxito y el correo prellenado.

Enfoque técnico:

- **Dominio**: nuevas reglas `validateRegistration` que **reutilizan** las reglas de correo y
  contraseña del login (una sola fuente, Principio IV) y nuevos textos en `messages.ts`.
- **Aplicación**: caso de uso `register` con el puerto `RegistrationGateway` (DIP).
- **Infraestructura**: `InMemoryRegistrationGateway` que comparte la misma lista de cuentas que
  `InMemoryAuthGateway`, para que la cuenta creada sirva en el login sin modificar el gateway
  de autenticación (Principio II, abierto/cerrado).
- **UI**: feature `register` (formulario, reducer y hook, mismo patrón que login), navegación
  mínima `/login` ↔ `/registro` con la History API **sin agregar librerías**, y extensiones
  pequeñas a componentes existentes (`BrandPanel` con textos por props, `Checkbox` con error,
  `Alert` con tono de éxito).
- **TDD**: cada historia empieza con pruebas que fallan, nombradas con el ID del escenario o
  requisito (`US2-5`, `FR-012`).

## Technical Context

**Language/Version**: TypeScript 5.9 (`strict`), Node.js ≥ 20 LTS para herramientas

**Primary Dependencies**: React 19, Vite 8, `@fontsource-variable/inter` (sin dependencias nuevas)

**Storage**: N/A. Cuentas en memoria durante la sesión de la página (Clarificación 1)

**Testing**: Vitest 5, React Testing Library, `@testing-library/user-event`, jsdom, `axe-core`
(helper `src/test/a11y.ts`), `@vitest/coverage-v8` con umbral 80 %

**Target Platform**: Navegadores modernos, de 320 px a escritorio

**Project Type**: Aplicación web de página única (SPA), solo frontend

**Performance Goals**: errores de validación en < 1 s (SC-006); registro simulado con espera de
1 s, igual que el login

**Constraints**: sin backend ni base de datos; sin librerías nuevas; WCAG 2.1 AA; la contraseña
nunca en URL, logs ni almacenamiento del navegador; sin scroll horizontal desde 320 px

**Scale/Scope**: 1 pantalla nueva (registro), 1 pantalla modificada (login: aviso de éxito,
correo prellenado y enlace "Regístrate"), 2 rutas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio / Regla | Cumplimiento en el diseño | Estado |
|---|---|---|
| I. TDD | Por cada historia: prueba roja → implementación → refactor. Orden: dominio → caso de uso → adaptador → reducer → componentes → App | ✅ |
| II. SOLID | `RegistrationGateway` separado de `AuthGateway` (ISP); el caso de uso recibe el puerto inyectado (DIP); `BrandPanel`, `Checkbox` y `Alert` se extienden por props con valores por defecto que no cambian el login (OCP) | ✅ |
| III. Clean Architecture | Reglas de registro en `domain/`; caso de uso en `application/`; adaptador en `infrastructure/`; la UI solo conoce el caso de uso. ESLint ya verifica la dirección de dependencias | ✅ |
| IV. DRY/KISS/YAGNI | Se reutilizan `normalizeEmail`, `isValidEmail` y las reglas de contraseña; la constante de 80 caracteres del nombre se mueve al dominio para que la usen el registro y `loadDemoAccounts`. Navegación con History API en lugar de un router (2 rutas) | ✅ |
| V. Seguridad | Validación en el límite (UI y caso de uso); mensajes sin detalles internos; el correo prellenado viaja en `history.state`, no en la URL; nada se persiste ni se registra | ✅ |
| VI. BRD/ARD | No existen documentos BRD/ARD para esta feature; el mensaje del Área de Negocio y el PDF del laboratorio actúan como requerimiento | ✅ N/A |
| 7. Dependencias | Ninguna dependencia nueva | ✅ |
| 8.1 Pruebas | Unitarias (dominio, caso de uso, adaptador, reducer, navegación) e integración (formulario, App con ambas rutas); cobertura ≥ 80 % | ✅ |
| 8.2 Convenciones | ESLint + Prettier + `tsc --noEmit` (incluidos en `npm run verify`) | ✅ |
| 8.3 Documentación | README actualizado (rutas y flujo de registro); contratos en `contracts/` | ✅ |
| 8.4 Accesibilidad AA | Errores asociados con `aria-describedby`, foco al primer error, avisos con `role="status"`/`alert`, prueba axe por vista | ✅ |
| 8.5 Reutilización | Se reutilizan TextField, PasswordField, Checkbox, Button, SocialButton, Divider, Alert, BrandPanel y el layout de pantalla | ✅ |
| 8.6 Sistema de diseño | Mismos tokens de Figma y tokens accesibles de 001; nuevo token de éxito con contraste AA | ⚠️ los tokens accesibles siguen pendientes de aprobación de diseño (heredado de 001) |
| 9.2 Trazabilidad | Pruebas y tareas referencian US/FR; el PR incluirá la tabla requisito → prueba | ✅ |
| 9.4 Controles | `npm run verify` debe pasar antes del PR | ✅ |

**Resultado del gate**: APROBADO. Única observación heredada: tokens accesibles pendientes de
aprobación de diseño (8.6), igual que en 001.

**Re-check post-diseño (Phase 1)**: data-model, contratos y quickstart no agregan dependencias ni
capas; se mantiene el resultado.

## Project Structure

### Documentation (this feature)

```text
specs/002-registro-usuarios/
├── plan.md                         # Este archivo
├── research.md                     # Phase 0
├── data-model.md                   # Phase 1
├── quickstart.md                   # Phase 1
├── contracts/
│   ├── registration-gateway.md     # Puerto de registro y caso de uso
│   └── ui-registro.md              # Contrato observable de la UI y navegación
├── checklists/
│   └── requirements.md
└── tasks.md                        # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── main.tsx                         # MOD: crea la lista compartida de cuentas e inyecta register
├── App.tsx                          # MOD: elige la pantalla según la ruta
├── domain/
│   ├── auth.ts                      # (sin cambios)
│   ├── registration.ts              # NUEVO: RegistrationRequest, NewAccount, RegistrationResult
│   ├── validation.ts                # MOD: validateRegistration + NAME_MAX_LENGTH (reutiliza reglas)
│   └── messages.ts                  # MOD: textos del registro
├── application/
│   ├── ports/RegistrationGateway.ts # NUEVO
│   └── register.ts                  # NUEVO: caso de uso
├── infrastructure/
│   ├── InMemoryRegistrationGateway.ts # NUEVO: agrega a la lista compartida
│   └── loadDemoAccounts.ts          # MOD: usa NAME_MAX_LENGTH del dominio
└── ui/
    ├── navigation/
    │   └── useRoute.ts              # NUEVO: /login ↔ /registro con History API
    ├── components/
    │   ├── Alert/                   # MOD: tono "success"
    │   └── Checkbox/                # MOD: label ReactNode, error y ref opcionales
    ├── layout/
    │   ├── BrandPanel/              # MOD: título y subtítulo por props (por defecto los del login)
    │   └── AuthLayout/              # NUEVO (movido desde features/login/LoginScreen)
    └── features/
        ├── login/                   # MOD: enlace "Regístrate", aviso de éxito, correo prellenado
        └── register/                # NUEVO
            ├── RegisterForm.tsx
            ├── RegisterForm.module.css
            ├── registerReducer.ts
            └── useRegisterForm.ts
```

**Structure Decision**: se mantiene el proyecto único de frontend y las pruebas junto al código
(`*.test.ts(x)`), como en 001. `LoginScreen` pasa a `ui/layout/AuthLayout` porque ahora lo usan
dos pantallas (8.5).

## Complexity Tracking

| Violación / desviación | Por qué es necesaria | Alternativa más simple rechazada porque |
|---|---|---|
| Navegación propia con History API (`useRoute`) | El requisito pide la ruta `/login` y volver con "Atrás"; hoy la app no tiene rutas | Un router externo es una dependencia nueva para 2 rutas (7.4, IV); un estado sin URL no cumple FR-013/FR-014 ni US3-3 |
| Tokens accesibles distintos a Figma (heredado de 001) | WCAG AA es obligatorio (8.4) | Ver `specs/001-login-billetera/research.md` R3 |

## Implementation Notes (2026-12-01)

- 188 pruebas en verde (77 nuevas); cobertura global: 98.8 % sentencias, 97.2 % ramas, 100 %
  funciones y líneas.
- `npm run verify`: lint, formato, tipos, pruebas, cobertura, build, licencias y secretos en
  verde. `npm audit --audit-level=high` falla por vulnerabilidades **preexistentes** en
  dependencias de desarrollo transitivas (`cross-spawn`, `minimatch`, `glob`, vía
  `license-checker-rseidelsohn` y `secretlint`); esta feature no agrega ni cambia dependencias
  (`package.json` y `package-lock.json` sin cambios). Se registra como deuda para 7.3.
- En Windows con `core.autocrlf=true`, Prettier marca los archivos con CRLF del checkout; se
  normalizaron a LF (sin cambios de contenido en git).
- Fidelidad verificada con el MCP de Figma sobre el frame `04 · Registro` (research.md R1):
  textos y medidas coinciden; se ajustaron los placeholders.

## CR-01: Verificación del celular (2026-12-01)

**Input**: spec.md, sección "Change Request CR-01" y "Clarifications · CR-01".

### Resumen del cambio técnico

- **Flujo nuevo en dos pasos**: "Crear cuenta" ya no crea la cuenta. El caso de uso
  `startRegistration` valida, normaliza, comprueba que correo y celular estén libres y pide el
  envío del código. El caso de uso `confirmRegistration` verifica el código y recién entonces
  crea la cuenta (FR-021, SC-007).
- **SMS detrás de un puerto**: `SmsGateway` (`sendCode`, `verifyCode`). Hoy lo implementa
  `SimulatedSmsGateway` (código válido `123456`, espera simulada). Un proveedor real (Twilio
  Verify, AWS SNS) se conectaría desde un backend sin cambiar dominio, casos de uso ni UI
  (research.md R10).
- **Reglas en el dominio**: política de contraseña y fortaleza (`password.ts`), celular
  (`phone.ts`) y reglas de intentos, bloqueo y reenvío (`verification.ts`) con el tiempo
  inyectado (`now`) para probarlas sin esperar.
- **Ruta `/verificacion`**: el registro pendiente vive solo en el estado de `App` (memoria). Sin
  registro pendiente, `/verificacion` redirige a `/registro` con `history.replaceState`
  (FR-031). "Cambiar celular" vuelve a `/registro` con un borrador (nombre, correo, celular).
- **UI**: `RegisterForm` suma el campo Celular con prefijo "+51" y el indicador de fortaleza, y
  pierde los botones de Google y Apple. Nueva feature `verification` (formulario, reducer y hook)
  con contador de reenvío y cuenta regresiva de bloqueo, usando `AuthLayout`, `TextField`,
  `Button` y `Alert` (FR-030).
- **Sin dependencias nuevas.**

### Constitution Check (CR-01)

| Principio | Cumplimiento | Estado |
|---|---|---|
| I. TDD | Reglas de dominio, casos de uso, adaptadores, reducers y pantallas empiezan con pruebas rojas; los temporizadores se prueban con relojes falsos | ✅ |
| II. SOLID | `SmsGateway` separado de `RegistrationGateway` (ISP); casos de uso con puertos inyectados (DIP); `TextField` gana `startAdornment` opcional sin romper usos (OCP) | ✅ |
| III. Clean Architecture | Intentos, bloqueo, reenvío y política de contraseña en `domain/`; la UI solo muestra el estado | ✅ |
| IV. DRY/KISS/YAGNI | Un solo lugar por regla; el login mantiene su validación (no se duplica la política del registro) | ✅ |
| V. Seguridad | El código y la contraseña nunca en URL, almacenamiento ni logs; registro pendiente solo en memoria; bloqueo tras 3 intentos; mensajes sin detalles internos | ✅ |
| 8.4 Accesibilidad | Indicador de fortaleza y contadores anunciados con `aria-live`; foco al primer error; prueba axe de la nueva pantalla | ✅ |
| 8.6 Sistema de diseño | Pantalla sin diseño en Figma construida solo con componentes y tokens existentes | ✅ |
| 9.2 Trazabilidad | Pruebas nombradas con FR-022 a FR-032 y US6-x; cada requisito marcado MODIFICA/AGREGA/ELIMINA | ✅ |

**Resultado del gate**: APROBADO.

### Estructura (cambios)

```text
src/domain/
├── password.ts          # NUEVO: política de registro (FR-005) y fortaleza (FR-025)
├── phone.ts             # NUEVO: normalización y validación del celular (FR-022, FR-023)
├── verification.ts      # NUEVO: intentos, bloqueo 5 min, reenvío 60 s (FR-028, FR-029)
├── registration.ts      # MOD: phone en solicitud y cuenta; resultados de inicio y confirmación
└── validation.ts        # MOD: validateRegistration usa password.ts y phone.ts
src/application/
├── ports/SmsGateway.ts  # NUEVO
├── ports/RegistrationGateway.ts  # MOD: checkAvailability
├── startRegistration.ts # NUEVO (reemplaza register.ts)
└── confirmRegistration.ts # NUEVO
src/infrastructure/
├── SimulatedSmsGateway.ts        # NUEVO
└── InMemoryRegistrationGateway.ts # MOD: celular único
src/ui/
├── navigation/useRoute.ts         # MOD: ruta /verificacion y replace
├── components/TextField/          # MOD: startAdornment (+51)
├── features/register/             # MOD: celular, fortaleza, sin Google/Apple
│   └── PasswordStrength.tsx       # NUEVO
└── features/verification/         # NUEVO: VerificationForm, reducer, hook
```

### Complexity Tracking (CR-01)

| Decisión | Por qué | Alternativa rechazada |
|---|---|---|
| Dos casos de uso (iniciar y confirmar) en vez de uno | La cuenta solo puede crearse tras verificar (FR-021); cada caso de uso tiene una responsabilidad | Un caso de uso con un flag de paso mezclaría responsabilidades (2.1) |
| Puerto `SmsGateway` aunque el envío sea simulado | Riesgos pidió validar identidad; un proveedor real exigirá backend y no debe tocar la UI | Comparar el código directamente en la UI pondría una regla de negocio en presentación (3.3) |
