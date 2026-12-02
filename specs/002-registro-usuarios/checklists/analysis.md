# Análisis de consistencia (`/speckit-analyze`)

**Feature**: `002-registro-usuarios` | **Date**: 2026-12-01 | **Artefactos**: spec.md, plan.md,
tasks.md, constitution 1.0.0

## Hallazgos

| ID | Categoría | Severidad | Ubicación | Hallazgo | Resolución |
|---|---|---|---|---|---|
| A1 | Inconsistencia | MEDIA | spec.md (casos borde) vs data-model.md | El spec pedía un mensaje de longitud para correos > 254; el plan reutiliza la regla del login (correo inválido) | Spec alineado con el login (FR-004): se trata como inválido |
| A2 | Cobertura | BAJA | tasks.md T018 | FR-001, FR-002 y FR-018 no tenían una prueba explícita | Agregados a T018 |
| A3 | Cobertura | BAJA | tasks.md T025 | Caso borde "desmarcar términos" sin prueba | Agregado a T025 |
| A4 | Ambigüedad | BAJA | research.md R6 | "alert" del enunciado vs aviso en página | Decisión confirmada por el desarrollador: aviso propio con estilo |

## Cobertura de requisitos

| Requisito | Tareas |
|---|---|
| FR-001, FR-002, FR-018 | T018, T021 |
| FR-003 a FR-007 | T004, T005, T025, T026 |
| FR-008, FR-009 | T025, T026 |
| FR-010 | T007, T018 |
| FR-011 | T017, T018 |
| FR-012 | T009, T018 |
| FR-013 | T019, T022, T023 |
| FR-014 | T027, T028 |
| FR-015 | T031, T032 |
| FR-016 | T029 |
| FR-017 | T014, T025, T030, T033 |
| FR-019 | T012 (correo fuera de la URL), T007 |
| FR-020 | T018 |
| FR-021 | T009, T023 |

**Requisitos sin tarea**: 0. **Tareas sin requisito**: 0 (T001, T034–T037 son controles de
calidad exigidos por la constitución 9.4).

## Constitución

Sin conflictos. TDD reflejado en el orden de tareas (pruebas antes que implementación); sin
dependencias nuevas; controles de `npm run verify` en T036.

## CR-01 · Analyze y converge (2026-12-01)

Comparación de spec, plan, tasks y código tras implementar el cambio.

| ID | Categoría | Severidad | Hallazgo | Resolución |
|---|---|---|---|---|
| C1 | Inconsistencia | MEDIA | research.md R6 seguía describiendo el aviso "Próximamente" de Google/Apple | Marcada como reemplazada por CR-01 |
| C2 | Inconsistencia | BAJA | La descripción del diseño en spec.md mencionaba los botones sociales | Nota CR-01 agregada |
| C3 | Ambigüedad | — | "Celular único", fortaleza, bloqueo y acceso directo a `/verificacion` | Resueltas en Clarifications · CR-01; sin `[NEEDS CLARIFICATION]` pendientes |
| C4 | Cobertura | — | Todos los requisitos nuevos o modificados tienen prueba | Ver tabla |

### Cobertura CR-01 (requisito → prueba)

| Requisito | Marca | Pruebas |
|---|---|---|
| FR-001 | MODIFICA | `RegisterForm.test.tsx` · FR-001 |
| FR-005 | MODIFICA | `password.test.ts`, `validation.test.ts`, `RegisterForm.test.tsx` · US2-4 |
| FR-013 / FR-021 | MODIFICA | `registration.test.ts` (no crea antes de verificar), `App.test.tsx` · US6-2, US1-8, SC-007 |
| FR-015 | ELIMINA | `RegisterForm.test.tsx` · US4-1 |
| FR-022 / FR-023 | AGREGA | `phone.test.ts`, `TextField.test.tsx`, `RegisterForm.test.tsx` · US2-10, US2-11 |
| FR-024 | AGREGA | `InMemoryRegistrationGateway.test.ts`, `registerReducer.test.ts`, `App.test.tsx` · US2-12 |
| FR-025 | AGREGA | `password.test.ts`, `PasswordStrength.test.tsx`, `RegisterForm.test.tsx` · US2-13 |
| FR-026 / FR-027 | AGREGA | `registration.test.ts`, `SimulatedSmsGateway.test.ts`, `VerificationForm.test.tsx` |
| FR-028 | AGREGA | `verification.test.ts`, `VerificationForm.test.tsx` · US6-6, US6-7 |
| FR-029 | AGREGA | `verification.test.ts`, `VerificationForm.test.tsx` · US6-5 |
| FR-030 | AGREGA | `VerificationForm.test.tsx` y `App.test.tsx` (axe) |
| FR-031 | AGREGA | `useRoute.test.ts`, `App.test.tsx` · US6-8 |
| FR-032 | AGREGA | `registerReducer.test.ts`, `RegisterForm.test.tsx`, `App.test.tsx` · US6-9 |

**Converge**: no quedan tareas sin implementar (T038–T056 completas); no se agregaron tareas nuevas.

