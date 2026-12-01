# Contract: UI de registro y navegación

Contrato observable (lo que el usuario y las pruebas ven). Las pruebas usan roles y etiquetas
accesibles, no clases CSS.

## Ruta `/registro`

| Elemento | Rol / nombre accesible | Comportamiento |
|---|---|---|
| Título | `heading` "Crea tu cuenta" (h1) | Subtítulo "Completa tus datos para comenzar" |
| Nombre completo | `textbox` "Nombre completo" | `autocomplete="name"` |
| Correo | `textbox` "Correo electrónico" | `type="email"`, `autocomplete="email"` |
| Contraseña | "Contraseña" + botón "Mostrar contraseña" | `autocomplete="new-password"` |
| Confirmar contraseña | "Confirmar contraseña" + botón "Mostrar contraseña" | `autocomplete="new-password"` |
| Términos | `checkbox` "Acepto los términos y condiciones" | Desmarcada por defecto |
| Crear cuenta | `button` "Crear cuenta" | En curso: "Creando cuenta…", deshabilitado |
| Separador | texto "o regístrate con" | — |
| Google / Apple | `button` "Google" / "Apple" | Muestra `status` "Próximamente" |
| Ir al login | `button` "Inicia sesión" precedido de "¿Ya tienes cuenta?" | Navega a `/login` |

- Cada error se muestra bajo su campo, con `aria-invalid="true"` y `aria-describedby`.
- Error general (servicio no disponible): `alert`.
- Panel de marca: "Comienza tu camino financiero." y texto de apoyo; visible desde 960 px, oculto
  en móvil (FR-016).

## Ruta `/login` (cambios)

| Situación | Comportamiento |
|---|---|
| Llega desde un registro exitoso | `status` "Tu cuenta se creó con éxito. Inicia sesión para continuar."; correo prellenado; foco en "Contraseña" |
| El usuario escribe en cualquier campo | El aviso de éxito desaparece |
| Enlace "Regístrate" | Navega a `/registro` con el formulario vacío |

## Navegación

- `/` y rutas desconocidas muestran el login.
- Cada navegación agrega una entrada al historial; "Atrás" vuelve a la pantalla anterior.
- El correo del aviso de éxito nunca aparece en la URL.
- El título del documento cambia: "Crea tu cuenta · KynWallet" / "Inicia sesión · KynWallet".

## CR-01 (2026-12-01)

- **AGREGA** `textbox` "Celular" (`type="tel"`, `inputmode="numeric"`, `autocomplete="tel-national"`)
  con el prefijo visible "+51" asociado a la etiqueta, entre "Correo electrónico" y "Contraseña".
- **AGREGA** indicador "Seguridad de la contraseña: Débil | Media | Fuerte" bajo "Contraseña"
  (`aria-live="polite"`), oculto con el campo vacío.
- **ELIMINA** el separador "o regístrate con" y los botones "Google" y "Apple".
- **MODIFICA** "Crear cuenta": un registro válido navega a `/verificacion` (ver
  `contracts/verification.md`), ya no a `/login`.
