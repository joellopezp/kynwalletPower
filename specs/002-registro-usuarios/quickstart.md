# Quickstart: validar el registro de usuarios

## Requisitos

- Node.js ≥ 20 y dependencias instaladas (`npm install`).
- `.env.local` con al menos una cuenta ficticia en `VITE_DEMO_USERS` (ver README).

## Validación automática

```bash
npm test               # pruebas (US*/FR* en los nombres)
npm run verify         # lint, formato, tipos, cobertura ≥ 80 %, build, auditorías y secretos
```

## Validación manual

```bash
npm run dev            # http://localhost:5173/registro
```

| # | Escenario | Resultado esperado | Referencia |
|---|---|---|---|
| 1 | Presionar "Crear cuenta" con todo vacío | 5 mensajes junto a cada campo; foco en "Nombre completo" | US2-1 |
| 2 | Correo "usuario@", salir del campo | "Ingresa un correo electrónico válido" | US2-3 |
| 3 | Contraseña "1234567", salir del campo | "La contraseña debe tener al menos 8 caracteres" | US2-4 |
| 4 | Confirmación distinta | "Las contraseñas no coinciden" | US2-5 |
| 5 | Correo de una cuenta de demostración | "Ya existe una cuenta con este correo" | FR-012 |
| 6 | Datos válidos y términos aceptados | Botón "Creando cuenta…"; luego `/login` con aviso de éxito, correo prellenado y foco en contraseña | US1-1, US1-2, US1-7 |
| 7 | Iniciar sesión con la cuenta recién creada | Vista de bienvenida con el nombre registrado | US1-8 |
| 8 | Recargar la página e intentar de nuevo | La cuenta creada ya no existe | FR-021 |
| 9 | "Google" o "Apple" | Aviso "Próximamente" | US4-1 |
| 10 | "¿Ya tienes cuenta? Inicia sesión" y luego "Atrás" | Va a `/login` y vuelve a `/registro` | US3-1, US3-3 |
| 11 | Ancho de 375 px y de 1440 px | Móvil: solo formulario. Escritorio: dos paneles | US5-1, US5-2 |

## CR-01: validación manual

| # | Escenario | Resultado esperado | Referencia |
|---|---|---|---|
| 12 | Celular "812345678" | "Ingresa un celular válido de 9 dígitos que empiece en 9" | US2-11 |
| 13 | Escribir una contraseña poco a poco | El indicador pasa de Débil a Media a Fuerte | US2-13 |
| 14 | Contraseña "Clave123456" (sin símbolo) | "Incluye al menos un símbolo" | US2-4 |
| 15 | Registro válido | Va a `/verificacion`; la cuenta aún no existe | US1-1, US6-1 |
| 16 | Código 111111 tres veces | Mensajes de intentos restantes y luego bloqueo de 5 min | US6-4, US6-5 |
| 17 | Esperar 60 s | "Reenviar código" se habilita | US6-6, US6-7 |
| 18 | Código 123456 | `/login` con aviso y correo prellenado | US6-2 |
| 19 | Registrar otra vez el mismo celular | "Ya existe una cuenta con este celular" | US2-12 |
| 20 | Abrir `/verificacion` directo o recargar | Redirige a `/registro` | US6-8 |
| 21 | "Cambiar celular" | `/registro` con nombre, correo y celular escritos | US6-9 |
