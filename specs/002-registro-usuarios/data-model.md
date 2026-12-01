# Data Model: Registro de Usuarios

**Feature**: `002-registro-usuarios` | **Date**: 2026-12-01

## RegistrationRequest (dominio)

Datos que el usuario envía desde el formulario. Solo existe mientras se completa.

| Campo | Tipo | Reglas (validación) | Mensaje si falla |
|---|---|---|---|
| `fullName` | texto | Recortado: obligatorio (FR-003), ≤ 80 caracteres (FR-007) | "Ingresa tu nombre completo" / "El nombre no puede superar 80 caracteres" |
| `email` | texto | Recortado y en minúsculas: obligatorio, formato válido, ≤ 254 (FR-004) | "Ingresa tu correo electrónico" / "Ingresa un correo electrónico válido" |
| `password` | texto | Sin recortar: obligatorio, 8 a 128 caracteres (FR-005) | "Ingresa tu contraseña" / "La contraseña debe tener al menos 8 caracteres" / "La contraseña no puede superar 128 caracteres" |
| `confirmPassword` | texto | Obligatorio, idéntico a `password` (FR-006) | "Confirma tu contraseña" / "Las contraseñas no coinciden" |
| `acceptedTerms` | booleano | Debe ser `true` (FR-003) | "Debes aceptar los términos y condiciones" |

`validateRegistration(request)` devuelve un objeto con un mensaje por campo inválido, o `{}`.

> Correo de más de 254 caracteres: se reutiliza `isValidEmail` del login, que lo considera
> inválido y muestra "Ingresa un correo electrónico válido". Se mantiene el mismo criterio que el
> login (FR-004) en vez de un mensaje distinto.

## NewAccount (dominio)

Cuenta normalizada que se entrega al puerto de registro.

| Campo | Origen |
|---|---|
| `displayName` | `fullName` recortado |
| `email` | `email` normalizado (recortado, minúsculas) |
| `password` | `password` tal cual |

Es compatible con `DemoAccount` de 001: la cuenta creada sirve para iniciar sesión (FR-021).

## RegistrationResult (dominio)

| Variante | Significado | Efecto en la UI |
|---|---|---|
| `{ kind: 'success', email }` | Cuenta creada | Navegar a `/login` con aviso de éxito y correo prellenado |
| `{ kind: 'email-taken' }` | El correo ya existe | Error "Ya existe una cuenta con este correo" en el campo correo (FR-012) |
| `{ kind: 'unavailable' }` | Servicio no disponible o error inesperado | Aviso general "No pudimos crear tu cuenta. Intenta más tarde." (FR-020) |

## RegisterFormState (UI)

```text
status: 'editing' | 'submitting'
values: { fullName, email, password, confirmPassword: string; acceptedTerms: boolean }
touched: un booleano por campo
fieldErrors: mensaje por campo visible (solo campos tocados)
formError: 'unavailable' | null
notice: string | null           # "Próximamente"
```

Transiciones:

```text
editing --change/blur--> editing (recalcula errores de campos tocados)
editing --submit con errores--> editing (todos los campos tocados, foco al primero)
editing --submit válido--> submitting
submitting --submit--> submitting (ignorado, FR-011)
submitting --result success--> (navega a /login)
submitting --result email-taken--> editing (error en email, valores conservados)
submitting --result unavailable--> editing (formError, valores conservados)
```

## Route (UI)

```text
path: '/login' | '/registro'     # '/' y rutas desconocidas → '/login'
state: { registeredEmail?: string }   # en history.state, nunca en la URL
```
