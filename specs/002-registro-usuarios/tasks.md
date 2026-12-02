---

description: "Task list for 002-registro-usuarios"
---

# Tasks: Pantalla de Registro de Usuarios de KynWallet

**Input**: Design documents from `/specs/002-registro-usuarios/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/registration-gateway.md,
contracts/ui-registro.md, quickstart.md

**Tests**: OBLIGATORIAS. La Constitución (Principio I, TDD) exige escribir cada prueba antes del
código y verla fallar (Rojo → Verde → Refactorizar).

**Organization**: tareas agrupadas por historia de usuario para implementarlas y probarlas de
forma independiente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia a la que pertenece (US1–US5)
- Rutas relativas a la raíz del repositorio. Las pruebas viven junto al código (`*.test.ts(x)`).
- Trazabilidad (9.2): cada `it(...)` empieza con el ID del escenario o requisito, p. ej.
  `it('US2-5: muestra "Las contraseñas no coinciden"…')`.

---

## Phase 1: Setup

**Purpose**: nada que instalar; solo preparar el entorno de la feature

- [X] T001 Verificar la línea base: `npm ci` y `npm test` en verde (111 pruebas) antes de cambiar código

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: dominio, puerto, adaptador, navegación y extensiones de componentes que todas las
historias usan

**⚠️ CRITICAL**: ninguna historia empieza hasta completar esta fase

### Dominio

- [X] T002 [P] Agregar a `src/domain/messages.ts` los textos de data-model.md: `NAME_REQUIRED`, `NAME_TOO_LONG`, `CONFIRM_REQUIRED`, `PASSWORD_MISMATCH`, `TERMS_REQUIRED`, `EMAIL_TAKEN`, `REGISTER_UNAVAILABLE`, `REGISTER_SUCCESS`, `COMING_SOON` ("Próximamente")
- [X] T003 [P] Crear `src/domain/registration.ts` con `RegistrationRequest`, `NewAccount` y `RegistrationResult` (data-model.md: `RegistrationRequest.fullName`, `.email`, `.password`, `.confirmPassword`, `.acceptedTerms`; `RegistrationResult` `success | email-taken | unavailable`)
- [X] T004 Escribir pruebas que fallen de `validateRegistration` en `src/domain/validation.test.ts`: FR-003 vacíos y nombre solo espacios, FR-004 correo inválido y >254, FR-005 contraseña <8 y >128 sin recortar, FR-006 confirmación vacía y distinta, FR-007 nombre >80 tras recortar (data-model.md `RegistrationRequest.fullName`), términos sin aceptar, y `{}` con datos válidos
- [X] T005 Implementar `validateRegistration` y `NAME_MAX_LENGTH = 80` en `src/domain/validation.ts`, reutilizando `normalizeEmail`, `isValidEmail` y las reglas de contraseña existentes (research.md R2); hacer que `src/infrastructure/loadDemoAccounts.ts` use `NAME_MAX_LENGTH` y confirmar que sus pruebas siguen en verde

### Aplicación e infraestructura

- [X] T006 [P] Crear el puerto `src/application/ports/RegistrationGateway.ts` (contracts/registration-gateway.md)
- [X] T007 Escribir pruebas que fallen del caso de uso en `src/application/register.test.ts`: normaliza nombre y correo y no recorta la contraseña; no llama al puerto si la solicitud es inválida; responde `unavailable` si el puerto lanza; propaga `email-taken` y `success`
- [X] T008 Implementar `createRegister` en `src/application/register.ts` hasta pasar T007
- [X] T009 Escribir pruebas que fallen de `src/infrastructure/InMemoryRegistrationGateway.test.ts`: `null` → `unavailable`; correo existente (sin distinguir mayúsculas) → `email-taken`; correo nuevo → `success` y queda en la lista; FR-021: un `InMemoryAuthGateway` con la misma lista autentica la cuenta nueva (usar `delayMs: 0`)
- [X] T010 Implementar `src/infrastructure/InMemoryRegistrationGateway.ts` hasta pasar T009 (research.md R4)
- [X] T011 [P] Crear `src/test/registerStub.ts`: caso de uso falso controlable (`defer`/`release`), análogo a `authStub.ts`

### Navegación y componentes compartidos

- [X] T012 [P] Escribir pruebas que fallen de `src/ui/navigation/useRoute.test.ts`: `/` y rutas desconocidas → `/login`; `navigate('/registro')` hace `pushState` y cambia la ruta; `navigate('/login', { registeredEmail })` guarda el correo en `history.state` y no en la URL; `popstate` actualiza la ruta (US3-3)
- [X] T013 Implementar `src/ui/navigation/useRoute.ts` hasta pasar T012 (research.md R5)
- [X] T014 [P] Pruebas y extensión de `Checkbox` (`src/ui/components/Checkbox/`): `label` como `ReactNode`, `error` opcional con `aria-invalid` y `aria-describedby`, `ref` opcional; sin cambios cuando no se pasan (research.md R8)
- [X] T015 [P] Pruebas y extensión de `Alert` (`src/ui/components/Alert/`): tono `success` con `role="status"`; icono decorativo (`aria-hidden`) y entrada suave que respeta `prefers-reduced-motion`; agregar `--success-50` y `--success-700` (contraste ≥ 4.5:1) en `src/ui/styles/tokens.css` (research.md R6, R7)
- [X] T016 [P] Extender `BrandPanel` con `title` y `subtitle` opcionales (por defecto los textos del login) y mover `src/ui/features/login/LoginScreen.tsx` + `.module.css` a `src/ui/layout/AuthLayout/` (acepta `brand` opcional); actualizar sus usos y confirmar las pruebas del login en verde

**Checkpoint**: `npm test` en verde; base lista para las historias

---

## Phase 3: User Story 1 - Crear una cuenta con datos válidos (Priority: P1) 🎯 MVP

**Goal**: registro exitoso con estado de carga, que lleva a `/login` con aviso de éxito y correo
prellenado, y la cuenta sirve para iniciar sesión

**Independent Test**: completar datos válidos, aceptar términos, "Crear cuenta" → `/login` con aviso
de éxito; iniciar sesión con la cuenta creada

### Tests for User Story 1 ⚠️

- [X] T017 [P] [US1] Pruebas que fallen de `src/ui/features/register/registerReducer.test.ts`: transiciones de data-model.md (`RegisterFormState`), incluido `submit` ignorado en `submitting` (FR-011) y resultados `email-taken`/`unavailable` que conservan valores
- [X] T018 [P] [US1] Pruebas que fallen de `src/ui/features/register/RegisterForm.test.tsx`: FR-001 los cuatro campos con etiqueta; FR-002 casilla desmarcada por defecto; FR-018 ambos campos de contraseña con control "Mostrar contraseña"; US1-1 envía la solicitud y llama a `onRegistered(email)`; US1-2 botón "Creando cuenta…" deshabilitado y un solo envío; US1-5 Enter envía; FR-012 muestra "Ya existe una cuenta con este correo" en el campo correo; FR-020 `alert` general conservando datos
- [X] T019 [P] [US1] Pruebas que fallen del login en `src/ui/features/login/LoginForm.test.tsx`: US1-6 el aviso de éxito desaparece al escribir; US1-7 correo prellenado y foco en contraseña

### Implementation for User Story 1

- [X] T020 [US1] Implementar `src/ui/features/register/registerReducer.ts` hasta pasar T017
- [X] T021 [US1] Implementar `src/ui/features/register/useRegisterForm.ts` (evita envíos dobles, no despacha tras desmontar) y `RegisterForm.tsx` + `RegisterForm.module.css` con el layout del frame `04 · Registro` (contracts/ui-registro.md) hasta pasar T018
- [X] T022 [US1] Extender `LoginForm` con `initialEmail` y `successMessage` opcionales hasta pasar T019
- [X] T023 [US1] Pruebas que fallen y luego implementación de `src/App.tsx` con rutas: `/registro` muestra `RegisterForm` y `/login` el login; registro exitoso → `/login` con aviso; US1-8 iniciar sesión con la cuenta creada (integración con gateways en memoria, `delayMs: 0`) en `src/App.test.tsx`
- [X] T024 [US1] Componer en `src/main.tsx` la lista compartida de cuentas, `InMemoryRegistrationGateway` y `createRegister`, e inyectar `register` en `App`

**Checkpoint**: US1 funcional y demostrable

---

## Phase 4: User Story 2 - Corregir los datos antes de enviar (Priority: P1)

**Goal**: errores junto a cada campo, foco al primero, valores conservados

**Independent Test**: enviar vacío y con cada dato inválido; ver mensajes y que no se crea la cuenta

- [X] T025 [P] [US2] Pruebas que fallen en `RegisterForm.test.tsx`: US2-1 cinco mensajes y foco en "Nombre completo"; US2-2 nombre solo espacios; US2-3/US2-4 errores al salir del campo; US2-5 confirmación distinta; US2-6 confirmación revalidada al cambiar la contraseña; US2-7 el error desaparece al corregir; US2-8 valores conservados; US2-9 `aria-describedby` apunta al mensaje; caso borde: desmarcar términos tras marcarlos impide el registro
- [X] T026 [US2] Completar `registerReducer.ts`, `useRegisterForm.ts` y `RegisterForm.tsx` (foco al primer error en el orden de research.md R3) hasta pasar T025

**Checkpoint**: US1 y US2 funcionan de forma independiente

---

## Phase 5: User Story 3 - Ir al inicio de sesión si ya tengo cuenta (Priority: P2)

**Goal**: navegación entre registro y login con historial

**Independent Test**: "Inicia sesión" → `/login`; "Regístrate" → `/registro`; "Atrás" vuelve

- [X] T027 [P] [US3] Pruebas que fallen en `src/App.test.tsx`: US3-1 "Inicia sesión" muestra el login sin aviso de éxito; US3-2 "Regístrate" muestra el registro vacío; US3-3 `popstate` vuelve a la pantalla anterior; el título del documento cambia por ruta
- [X] T028 [US3] Conectar el enlace "Regístrate" de `LoginForm` y "¿Ya tienes cuenta? Inicia sesión" de `RegisterForm` con `useRoute`, y actualizar `document.title`, hasta pasar T027

---

## Phase 6: User Story 5 - Registrarme desde cualquier dispositivo (Priority: P2)

**Goal**: dos paneles en escritorio, solo formulario en móvil, operable con teclado

**Independent Test**: revisar 375 px y 1440 px; recorrer el formulario con Tab

- [X] T029 [US5] Panel de marca del registro con "Comienza tu camino financiero." y su texto de apoyo vía `AuthLayout` (FR-016); verificar que el panel se oculta bajo 960 px y que no hay scroll horizontal desde 320 px (SC-005)
- [X] T030 [P] [US5] Prueba de orden de foco con teclado (US5-3) en `RegisterForm.test.tsx`

---

## Phase 7: User Story 4 - Registro con Google o Apple (Priority: P3)

**Goal**: aviso "Próximamente" sin alterar el formulario

- [X] T031 [P] [US4] Prueba que falle en `RegisterForm.test.tsx`: US4-1 "Google" y "Apple" muestran `status` "Próximamente" y no cambian los valores
- [X] T032 [US4] Conectar `SocialButton` con el aviso (`Alert` tono `info`) hasta pasar T031

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T033 [P] Pruebas de accesibilidad con `expectNoA11yViolations` en `src/App.test.tsx`: registro vacío, registro con errores y login con aviso de éxito (FR-017, SC-004)
- [X] T034 [P] Revisar fidelidad visual contra el frame `04 · Registro` (MCP de Figma o imagen del enunciado): colores, tipografía, espaciados y textos del panel de marca
- [X] T035 [P] Actualizar `README.md`: rutas `/login` y `/registro`, flujo de registro y enlace a `specs/002-registro-usuarios/`
- [X] T036 Ejecutar `npm run verify` y corregir hasta que todo pase (9.4)
- [X] T037 Ejecutar la validación manual de `quickstart.md` y tomar capturas de escritorio y móvil para el PR

---

## Dependencies & Execution Order

- **Setup (Fase 1)** → **Foundational (Fase 2)** → historias.
- **US1 (P1)** es el MVP y depende solo de la Fase 2.
- **US2 (P1)** comparte archivos con US1 (`RegisterForm`, reducer): hacerla después de US1.
- **US3 (P2)** depende de `useRoute` (T013) y de que existan ambas pantallas (T021, T022).
- **US5 (P2)** y **US4 (P3)** dependen de `RegisterForm` (T021).
- **Polish (Fase 8)** al final.

Dentro de cada historia: pruebas (rojas) → implementación (verde) → refactor.

## Parallel Example: Foundational

```text
En paralelo: T002 (messages), T003 (tipos), T006 (puerto), T011 (stub), T012 (useRoute tests),
T014 (Checkbox), T015 (Alert), T016 (BrandPanel/AuthLayout)
```

## Parallel Example: User Story 1

```text
En paralelo: T017 (reducer tests), T018 (RegisterForm tests), T019 (LoginForm tests)
```

## Implementation Strategy

1. **MVP**: Fases 1–3 (US1) → demostrar registro y login con la cuenta nueva.
2. **Incremental**: US2 (validaciones) → US3 (navegación) → US5 (responsive) → US4 (social).
3. **Cierre**: Fase 8 con `npm run verify` en verde, capturas y tabla requisito → prueba para el PR.

---

## CR-01: Verificación del celular (2026-12-01)

**Input**: spec.md (Change Request CR-01, Clarifications · CR-01), plan.md (CR-01), research.md
R9–R14, data-model.md (CR-01), contracts/verification.md, contracts/ui-registro.md (CR-01).

**Tests**: OBLIGATORIAS (TDD). Cada `it(...)` empieza con el ID (FR-0xx o US6-x).

### Phase 9: Dominio y aplicación (bloqueante)

- [X] T038 [P] Pruebas que fallen y luego `src/domain/password.ts`: política FR-005 (primera regla que falta, en orden longitud → mayúscula → número → símbolo; máximo 128) y `passwordStrength` FR-025 (0–2 Débil, 3 Media, 4 Fuerte, `null` vacío) (research.md R12; data-model.md `RegistrationRequest.password`)
- [X] T039 [P] Pruebas que fallen y luego `src/domain/phone.ts`: `normalizePhone` (sin espacios ni guiones), validación FR-023 (9 dígitos que empiezan en 9), formato `+51XXXXXXXXX` y `maskPhone` para la pantalla de verificación (research.md R13; data-model.md `RegistrationRequest.phone`)
- [X] T040 [P] Pruebas que fallen y luego `src/domain/verification.ts`: `MAX_ATTEMPTS`, `LOCK_MS`, `RESEND_MS`, `CODE_LENGTH`, `isCodeFormatValid`, `registerWrongCode`, `isLocked`, `lockRemainingMs`, `resendRemainingMs`, `resend` con `now` inyectado (FR-028, FR-029; data-model.md `VerificationState`)
- [X] T041 Actualizar `src/domain/registration.ts` y `validateRegistration` (campo `phone`, política nueva de contraseña) y sus pruebas en `validation.test.ts` (FR-001, FR-005, FR-023, US2-1); `DemoAccount.phone` opcional en `src/domain/auth.ts`; mensajes nuevos en `messages.ts`
- [X] T042 [P] Puerto `src/application/ports/SmsGateway.ts` y `checkAvailability` en `RegistrationGateway` (contracts/verification.md)
- [X] T043 Pruebas que fallen y luego `src/application/startRegistration.ts` (valida, normaliza, disponibilidad, envía código) y `src/application/confirmRegistration.ts` (verifica código y recién entonces registra) más `resendCode`; eliminar `register.ts` (FR-021, FR-024, FR-026, SC-007; research.md R9)
- [X] T044 [P] Pruebas que fallen y luego `src/infrastructure/SimulatedSmsGateway.ts` (FR-027: solo `123456`) y celular único en `InMemoryRegistrationGateway` (`checkAvailability` y `register` con `phone-taken`) (FR-024)
- [X] T045 [P] `loadDemoAccounts` acepta `phone` opcional válido; actualizar `src/test/registerStub.ts` con dobles de `startRegistration`, `confirmRegistration` y `resendCode`

### Phase 10: Registro (US2, US4)

- [X] T046 [P] `TextField` con `startAdornment` opcional (prefijo "+51") y su prueba
- [X] T047 [P] Pruebas que fallen y luego `src/ui/features/register/PasswordStrength.tsx` (FR-025: texto y barra, `aria-live="polite"`, oculto con el campo vacío)
- [X] T048 Pruebas que fallen en `RegisterForm.test.tsx` y `registerReducer.test.ts`: US2-1 (6 mensajes), US2-4 (regla que falta), US2-10 (+51), US2-11 (celular inválido), US2-12 (celular repetido), US2-13 (indicador), US4-1 **[ELIMINA]** (sin Google, Apple ni separador), US1-1 (resultado `code-sent`); luego implementar en `registerReducer.ts`, `useRegisterForm.ts` y `RegisterForm.tsx` (borrador inicial para "Cambiar celular")

### Phase 11: Verificación (US6)

- [X] T049 Pruebas que fallen de `src/ui/features/verification/verificationReducer.test.ts` (transiciones con el dominio de T040)
- [X] T050 Pruebas que fallen de `src/ui/features/verification/VerificationForm.test.tsx` con relojes falsos: US6-1 (título y número oculto), US6-2 (123456 → `onVerified`), US6-3 (formato no cuenta), US6-4 (intentos restantes), US6-5 (bloqueo 5 min con cuenta regresiva y desbloqueo), US6-6/US6-7 (reenviar a los 60 s con contador), US6-9 ("Cambiar celular"), doble clic, accesibilidad
- [X] T051 Implementar `verificationReducer.ts`, `useVerification.ts` (temporizador de 1 s), `VerificationForm.tsx` y su CSS con componentes y tokens existentes (FR-030) hasta pasar T049–T050
- [X] T052 `useRoute` con `/verificacion` y `replace` (pruebas en `useRoute.test.ts`); `App` con el registro pendiente y el borrador en memoria: registro → `/verificacion` → `/login`; acceso directo o recarga → `/registro` (US6-8, FR-031); "Cambiar celular" → `/registro` con borrador (US6-9, FR-032); `main.tsx` compone `SimulatedSmsGateway`
- [X] T053 Pruebas de integración en `App.test.tsx` con adaptadores reales en memoria y relojes falsos: flujo completo, celular repetido tras un registro verificado, cuenta inexistente antes de verificar (SC-007), login con la cuenta nueva, axe de `/verificacion`

### Phase 12: Cierre

- [X] T054 [P] Actualizar `README.md` (ruta `/verificacion`, código simulado `123456`, `phone` opcional en `VITE_DEMO_USERS`) y `.env.example` si aplica
- [X] T055 `npm run verify` y validación manual de quickstart.md (escenarios 12–21)
- [X] T056 `/speckit-analyze` + converge: confirmar que spec, plan, tasks y código dicen lo mismo; registrar en `checklists/analysis.md`

### Dependencias CR-01

T038–T040 → T041 → T042–T045 → T046–T048 → T049–T053 → T054–T056. Dentro de cada tarea: prueba
roja → implementación → refactor.
