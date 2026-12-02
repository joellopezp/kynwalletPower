# Research: Pantalla de Registro de Usuarios de KynWallet

**Feature**: `002-registro-usuarios` | **Date**: 2026-12-01

## R1. Fuente del diseño

- **Decision**: usar el frame `04 · Registro` (nodo `31:2`) del archivo de Figma
  `f7uDsv8sh6ZOtK2OitTqtg`, vía el MCP oficial de Figma cuando esté conectado; mientras tanto, la
  imagen del frame incluida en el enunciado del laboratorio. Medidas, colores y tipografía se
  toman de los tokens ya extraídos del mismo archivo en `src/ui/styles/tokens.css`.
- **Rationale**: el login (nodo `2:2`) y el registro comparten el sistema visual (panel de marca
  con degradado, tarjeta, campos de 52 px, botón principal naranja, botones sociales). Reutilizar
  los tokens garantiza consistencia (8.6) y evita gastar lecturas limitadas del MCP.
- **Alternatives considered**: volver a extraer todos los tokens desde el frame 31:2 (duplicaría
  tokens idénticos); maquetar a ojo desde la imagen (menor fidelidad).
- **Verificación con el MCP (2026-12-01)**: `get_design_context` sobre el nodo `31:2` de una
  copia del archivo en borradores del desarrollador (`ejCet0YhH1OWMkzrvn9B8g`, el original solo
  permite lectura y el MCP exige permiso de edición). Resultado:
  - Coinciden: textos del panel de marca ("Comienza tu / camino financiero." y "Crea tu cuenta en
    minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar."),
    tarjeta, títulos, etiquetas, alturas (52 px campos, 48 px sociales), radios, tipografía y
    espaciados (16 px entre campos, ~20 px entre bloques).
  - Corregido: placeholders "Ej: Diego Martínez" y "••••••••" en ambas contraseñas.
  - Desviaciones heredadas de 001 (research.md R3 de 001): colores del botón (`#ff6b3d`), enlaces
    (`#ef5226`), subtítulo (`#8a8ba8`) y bordes (`#d7d9e6`) se reemplazan por tokens accesibles
    WCAG AA.
  - No aplicado: el degradado del panel en este frame usa otro ángulo (70.7°) que el del login
    (121.2°); se mantiene un solo token `--brand-gradient` para ambas pantallas (8.6, DRY).

## R2. Reutilización de reglas de validación

- **Decision**: `validateRegistration` reutiliza `normalizeEmail`, `isValidEmail`,
  `PASSWORD_MIN_LENGTH` y `PASSWORD_MAX_LENGTH` de `domain/validation.ts`. La constante del
  máximo de 80 caracteres del nombre pasa de `loadDemoAccounts.ts` al dominio
  (`NAME_MAX_LENGTH`).
- **Rationale**: Principio IV (una sola fuente por regla) y FR-004/FR-005 piden el mismo
  criterio que el login.
- **Alternatives considered**: reglas propias del registro (duplicación).

## R3. Orden y momento de los mensajes de validación

- **Decision**: mismo patrón "touched" del login: un campo muestra su error tras perder el foco
  o al enviar; si ya está tocado, el error se recalcula en cada cambio. La confirmación se
  revalida al cambiar la contraseña. Al enviar con errores, el foco va al primer campo inválido
  en orden visual: nombre, correo, contraseña, confirmación, términos.
- **Rationale**: Clarificación 2 (opción A), FR-006, FR-008 y FR-009.
- **Alternatives considered**: validar en cada tecla desde el inicio (rechazado en clarify).

## R4. Persistencia de cuentas y uso en el login

- **Decision**: `main.tsx` crea una única lista mutable de cuentas (cuentas de demostración de
  `VITE_DEMO_USERS`). `InMemoryAuthGateway` la lee en cada intento y
  `InMemoryRegistrationGateway` agrega las nuevas cuentas a esa misma lista. Nada se guarda en
  el navegador.
- **Rationale**: Clarificación 1 (opción A) y FR-021. El gateway de autenticación ya lee la lista
  en cada llamada, así que no se modifica (OCP). No persistir contraseñas en `localStorage`
  cumple 5.3/5.4.
- **Alternatives considered**: `localStorage` (guarda contraseñas en claro en el navegador);
  un "store" nuevo que obligue a cambiar `InMemoryAuthGateway` (más cambios sin beneficio).
- **Caso borde**: si `VITE_DEMO_USERS` falta o es inválida, el registro responde
  `unavailable`, igual que el login, y se muestra "No pudimos crear tu cuenta. Intenta más
  tarde." (FR-020).

## R5. Navegación `/login` ↔ `/registro`

- **Decision**: hook `useRoute` con `history.pushState` y el evento `popstate`. Rutas: `/login`
  (y `/` como alias) y `/registro`. Los datos del aviso de éxito (correo registrado) viajan en
  `history.state`, no en la URL.
- **Rationale**: FR-013, FR-014 y US3-3 (botón "Atrás"); sin dependencia nueva (7.4, IV);
  `history.state` evita exponer el correo en la URL (5.4, FR-019).
- **Alternatives considered**: React Router (dependencia para 2 rutas); rutas con hash
  (`#/login`, no cumple literalmente "/login"); estado interno sin URL (no cumple "Atrás").
- **Nota de despliegue**: el servidor de desarrollo de Vite ya sirve `index.html` para
  cualquier ruta, por lo que recargar en `/registro` funciona.

## R6. Aviso "Próximamente" de Google y Apple · **Reemplazada por CR-01**

> CR-01 (FR-015 [ELIMINA]) quitó los botones de Google y Apple; esta decisión queda solo como
> historial. El tono `info` de `Alert` se sigue usando para "Te enviamos un nuevo código".

- **Decision**: mostrar un aviso en la página con el componente `Alert` (tono `info`,
  `role="status"`) con el texto "Próximamente", igual que los avisos del login. Se mejora su
  presentación con un icono decorativo y una entrada suave (respetando
  `prefers-reduced-motion`), con los tokens de marca. Decisión confirmada por el desarrollador
  (2026-12-01): se descarta `window.alert()` por ser genérico y fuera del sistema de diseño.
- **Rationale**: es accesible (los lectores de pantalla lo anuncian), consistente con el login y
  comprobable en pruebas. FR-015 pide un aviso; no exige una ventana del navegador.
- **Alternatives considered**: `window.alert("Próximamente")`: cumple literalmente el enunciado
  pero bloquea la página y no sigue el sistema de diseño.

## R7. Aviso de éxito en el login

- **Decision**: nuevo tono `success` en `Alert` (`role="status"`), con tokens
  `--success-50` (fondo) y `--success-700` (texto) con contraste ≥ 4.5:1. Se oculta en el
  primer cambio de cualquier campo del login. El correo registrado se prellena y el foco va a la
  contraseña.
- **Rationale**: Clarificaciones 3 y 4 (opción A), FR-013, 8.4.
- **Alternatives considered**: aviso flotante temporal (rechazado en clarify por accesibilidad).

## R8. Casilla de términos con error

- **Decision**: `Checkbox` acepta `label` como `ReactNode` (para resaltar "términos y
  condiciones" como en el diseño), `error` opcional asociado con `aria-describedby` y
  `aria-invalid`, y `ref` para poder enfocarla. Sin valores nuevos, se comporta igual que hoy.
- **Rationale**: FR-002, FR-003, FR-009, FR-017; OCP.
- **Alternatives considered**: un componente nuevo solo para términos (duplicaría Checkbox).
- **Nota**: "términos y condiciones" se resalta visualmente pero no es un enlace, porque la
  página de términos está fuera de alcance (evita un enlace roto).

## R9. Momento de creación de la cuenta (CR-01)

- **Decision**: la cuenta se crea en `confirmRegistration`, después del código correcto. En
  `startRegistration` solo se comprueba disponibilidad de correo y celular y se envía el código.
  `register` vuelve a comprobar ambos al crear (otro registro pudo ocupar el dato mientras
  tanto).
- **Rationale**: FR-021 y SC-007: ninguna cuenta sin verificación.
- **Alternatives considered**: crear la cuenta "inactiva" y activarla al verificar (estado extra
  sin requisito, YAGNI).

## R10. Simulación del SMS y camino a producción (CR-01)

- **Decision**: puerto `SmsGateway { sendCode(phone); verifyCode(phone, code) }` implementado por
  `SimulatedSmsGateway` (código `123456`, espera de 1 s). La verificación del código ocurre en el
  adaptador, no en la UI.
- **Rationale**: FR-027; un proveedor real (Twilio Verify, AWS SNS) requiere credenciales que no
  pueden vivir en una app solo-cliente (5.3). Con el puerto, producción solo agrega un adaptador
  HTTP hacia un backend propio.
- **Alternatives considered**: enviar SMS reales desde el navegador (expone secretos);
  comparar `123456` en el componente (regla de negocio en la UI, 3.3).

## R11. Intentos, bloqueo y reenvío (CR-01)

- **Decision**: funciones puras en `domain/verification.ts` con `now` inyectado:
  `MAX_ATTEMPTS = 3`, `LOCK_MS = 5 min`, `RESEND_MS = 60 s`, `CODE_LENGTH = 6`. Un código con
  formato inválido no cuenta como intento. Al vencer el bloqueo se reinician los intentos.
  Reenviar reinicia el contador de 60 s pero no el bloqueo.
- **Rationale**: Clarificación 3 (A), FR-028, FR-029; probables con relojes falsos.
- **Alternatives considered**: lógica de tiempos dentro del hook de React (no comprobable de forma
  aislada y mezcla capas).

## R12. Política y fortaleza de contraseña (CR-01)

- **Decision**: `domain/password.ts` con 4 reglas (longitud ≥ 10, mayúscula, número, símbolo) y
  máximo 128. El mensaje de error nombra la primera regla que falta, en ese orden. La fortaleza
  cuenta reglas cumplidas: 0–2 Débil, 3 Media, 4 Fuerte (Clarificación 2). "Símbolo" = cualquier
  carácter que no sea letra ni número. El login no cambia (cuentas existentes).
- **Rationale**: FR-005, FR-025; una sola fuente para validación e indicador.
- **Alternatives considered**: librería de fortaleza (`zxcvbn`): dependencia pesada y no
  coincide con la política pedida.

## R13. Celular (CR-01)

- **Decision**: `domain/phone.ts`: se quitan espacios y guiones, se exigen 9 dígitos que empiezan
  en 9 y se guarda como `+51XXXXXXXXX`. El prefijo se muestra fijo como "+51" al inicio del campo
  (solo Perú en esta versión, supuesto de la spec). Unicidad contra las cuentas en memoria
  (Clarificación 1). Las cuentas de demostración pueden declarar `phone` opcional en
  `VITE_DEMO_USERS`.
- **Rationale**: FR-022 a FR-024.
- **Alternatives considered**: selector de países (sin requisito; la validación es peruana).

## R14. Estado entre registro y verificación (CR-01)

- **Decision**: `App` guarda en estado de React el registro pendiente y el borrador para "Cambiar
  celular". `useRoute` suma `replace` para redirigir sin dejar `/verificacion` en el historial.
- **Rationale**: Clarificación 4 (A): nada de datos personales ni contraseñas en
  `sessionStorage`/`localStorage` (5.3/5.4); una recarga vuelve a `/registro`.
- **Alternatives considered**: `history.state` (dejaría la contraseña en el historial del
  navegador); `sessionStorage` (persistencia de datos sensibles).
