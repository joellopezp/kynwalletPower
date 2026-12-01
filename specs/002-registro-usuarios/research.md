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

## R6. Aviso "Próximamente" de Google y Apple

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
