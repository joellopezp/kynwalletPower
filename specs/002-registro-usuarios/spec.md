# Feature Specification: Pantalla de Registro de Usuarios de KynWallet

**Feature Branch**: `feature/registro-joel-lopez`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente de
KynWallet cree su cuenta. El usuario debe poder ingresar su nombre completo, correo electrónico,
contraseña y confirmación de contraseña, y aceptar los términos y condiciones. La cuenta se crea
solo si todos los campos están completos, el correo tiene formato válido, la contraseña tiene al
menos 8 caracteres, ambas contraseñas coinciden y aceptó los términos. Si algo falla, el usuario
ve un mensaje junto al campo con error, sin perder lo que escribió. Al registrarse con éxito
vuelve al inicio de sesión con un mensaje de éxito. Los botones de Google y Apple muestran
'Próximamente', y el enlace '¿Ya tienes cuenta? Inicia sesión' lleva al inicio de sesión. En
escritorio se ve en dos paneles (marca + formulario) y en móvil solo el formulario. Considera
casos borde: espacios al inicio o final, nombre compuesto solo por espacios, correo en
mayúsculas y que la confirmación deje de coincidir si se cambia la contraseña. Al enviar con
errores, el foco va al primer campo con error, y mientras se procesa el registro no se permiten
envíos duplicados. Queda fuera de alcance: verificación de correo, registro real con
Google/Apple, guardar cuentas en un servidor y recuperar contraseña."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`). Compuesto por un panel de
marca (logo KynWallet, titular "Comienza tu camino financiero.", texto de apoyo y tarjeta
ilustrativa) y un panel de formulario ("Crea tu cuenta", "Completa tus datos para comenzar",
campos Nombre completo, Correo electrónico, Contraseña y Confirmar contraseña con control de
visibilidad, casilla "Acepto los términos y condiciones", botón "Crear cuenta", separador
"o regístrate con", botones Google y Apple, y enlace "¿Ya tienes cuenta? Inicia sesión").

**Relación con otras features**: complementa `001-login-billetera`. Ambas pantallas comparten la
identidad visual, las reglas de formato de correo y de longitud de contraseña, y el estilo de los
mensajes al usuario.

## Clarifications

### Session 2026-12-01

- Q: ¿La cuenta recién creada sirve para iniciar sesión después? → A: Sí, mientras la página siga
  abierta: se guarda junto a las cuentas de demostración y no sobrevive a una recarga.
- Q: ¿Cuándo se muestran los errores de validación? → A: Al salir del campo o al enviar; si un
  campo ya muestra un error, se actualiza mientras el usuario escribe.
- Q: ¿Cómo se muestra el mensaje de éxito en el inicio de sesión? → A: Un aviso de éxito encima
  del formulario de inicio de sesión, que desaparece cuando el usuario empieza a escribir.
- Q: ¿Al llegar al inicio de sesión, el correo registrado viene escrito? → A: Sí, el correo viene
  prellenado y el foco queda en el campo de contraseña.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero registrar mi nombre, correo y contraseña y aceptar los
términos, para tener una cuenta con la que pueda iniciar sesión.

**Why this priority**: es el objetivo de la campaña de captación; sin este flujo la pantalla no
entrega valor.

**Independent Test**: se completan los cuatro campos con datos válidos, se marca la casilla de
términos, se presiona "Crear cuenta" y se verifica que el usuario llega al inicio de sesión con
un mensaje de éxito.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro cargada, **When** el usuario completa nombre, correo,
   contraseña y confirmación válidos, acepta los términos y presiona "Crear cuenta", **Then** el
   sistema registra la cuenta y lo lleva a la pantalla de inicio de sesión, donde ve el mensaje
   "Tu cuenta se creó con éxito. Inicia sesión para continuar."
2. **Given** el usuario envió el formulario con datos válidos, **When** el registro está en
   curso, **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado y no
   admite envíos adicionales.
3. **Given** el usuario escribe el correo con mayúsculas o con espacios al inicio o al final,
   **When** envía el formulario con el resto de datos válidos, **Then** el registro se completa y
   el correo se guarda sin espacios periféricos y en minúsculas.
4. **Given** el usuario escribe el nombre con espacios al inicio o al final, **When** se registra,
   **Then** el nombre se guarda sin esos espacios.
5. **Given** el usuario está en cualquier campo del formulario, **When** presiona la tecla Enter,
   **Then** el formulario se envía igual que al presionar "Crear cuenta".
6. **Given** la pantalla de inicio de sesión muestra el mensaje de éxito del registro, **When**
   el usuario empieza a escribir en el formulario de inicio de sesión, **Then** el mensaje de
   éxito deja de mostrarse.
7. **Given** el usuario acaba de registrarse, **When** llega a la pantalla de inicio de sesión,
   **Then** el correo registrado aparece prellenado y el foco está en el campo de contraseña.
8. **Given** el usuario se registró y la página sigue abierta, **When** inicia sesión con el
   correo y la contraseña registrados, **Then** accede igual que con una cuenta de
   demostración.

---

### User Story 2 - Corregir los datos antes de enviar (Priority: P1)

Como nuevo cliente, quiero que el formulario me diga qué dato falta o es incorrecto, junto al
campo correspondiente, para corregirlo sin perder lo que ya escribí.

**Why this priority**: las validaciones son un requisito explícito del negocio y evitan crear
cuentas con datos inválidos; sin ellas el flujo P1 no es seguro.

**Independent Test**: se envía el formulario vacío y luego con cada tipo de dato inválido, y se
verifica el mensaje junto a cada campo y que la cuenta no se crea.

**Acceptance Scenarios**:

1. **Given** todos los campos vacíos y la casilla sin marcar, **When** el usuario presiona
   "Crear cuenta", **Then** se muestran los mensajes "Ingresa tu nombre completo", "Ingresa tu
   correo electrónico", "Ingresa tu contraseña", "Confirma tu contraseña" y "Debes aceptar los
   términos y condiciones" junto a cada elemento, la cuenta no se crea y el foco se mueve al
   primer campo con error.
2. **Given** un nombre compuesto solo por espacios, **When** el usuario envía el formulario,
   **Then** se muestra "Ingresa tu nombre completo".
3. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** el
   usuario sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido".
4. **Given** una contraseña con menos de 8 caracteres, **When** el usuario sale del campo o envía
   el formulario, **Then** se muestra "La contraseña debe tener al menos 8 caracteres".
5. **Given** una confirmación distinta de la contraseña, **When** el usuario sale del campo de
   confirmación o envía el formulario, **Then** se muestra "Las contraseñas no coinciden".
6. **Given** contraseña y confirmación iguales, **When** el usuario modifica después la
   contraseña, **Then** el campo de confirmación muestra "Las contraseñas no coinciden" (si ya
   tenía valor).
7. **Given** un campo con mensaje de validación, **When** el usuario corrige el valor, **Then**
   el mensaje de ese campo desaparece.
8. **Given** el formulario se envió con errores, **When** se muestran los mensajes, **Then** todos
   los valores escritos por el usuario se conservan.
9. **Given** un campo con error, **When** un lector de pantalla lee el campo, **Then** se anuncia
   el mensaje de error asociado.

---

### User Story 3 - Ir al inicio de sesión si ya tengo cuenta (Priority: P2)

Como cliente que ya tiene cuenta, quiero un enlace visible para ir al inicio de sesión, para no
registrarme dos veces.

**Why this priority**: evita cuentas duplicadas y conecta ambas pantallas, pero el registro (P1)
es demostrable sin él.

**Independent Test**: desde la pantalla de registro se presiona "Inicia sesión" y se verifica que
se muestra la pantalla de inicio de sesión.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa el enlace "¿Ya tienes cuenta?
   Inicia sesión", **Then** se muestra la pantalla de inicio de sesión en la dirección `/login`,
   sin mensaje de éxito.
2. **Given** la pantalla de inicio de sesión, **When** el usuario activa el enlace "Regístrate",
   **Then** se muestra la pantalla de registro con el formulario vacío.
3. **Given** el usuario navegó entre registro e inicio de sesión, **When** usa el botón "Atrás"
   del navegador, **Then** vuelve a la pantalla anterior.

---

### User Story 4 - Registro con Google o Apple (Priority: P3)

Como nuevo cliente, quiero ver las opciones de registro con Google y Apple, y saber que estarán
disponibles más adelante.

**Why this priority**: forma parte del diseño, pero el registro social real está fuera de
alcance; solo se informa al usuario.

**Independent Test**: se presiona cada botón social y se verifica el aviso "Próximamente".

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario presiona "Google" o "Apple", **Then** se
   muestra un aviso con el texto "Próximamente" y los datos del formulario no cambian.

---

### User Story 5 - Registrarme desde cualquier dispositivo (Priority: P2)

Como nuevo cliente, quiero registrarme cómodamente tanto desde el computador como desde el
celular.

**Why this priority**: la campaña de captación llega por distintos canales y dispositivos.

**Independent Test**: se abre la pantalla en un ancho de escritorio y en uno de móvil y se
verifica la distribución.

**Acceptance Scenarios**:

1. **Given** una pantalla de escritorio, **When** se carga el registro, **Then** se ven dos
   paneles: el panel de marca a la izquierda y el formulario a la derecha.
2. **Given** una pantalla de móvil, **When** se carga el registro, **Then** solo se ve el
   formulario, sin desplazamiento horizontal y con todos sus elementos operables.
3. **Given** cualquier tamaño de pantalla, **When** el usuario navega solo con el teclado,
   **Then** puede completar y enviar el formulario siguiendo un orden de foco lógico.

---

### Edge Cases

- Campos con espacios al inicio o al final: nombre y correo se recortan antes de validar y
  guardar; la contraseña y su confirmación se toman tal cual, sin recortar.
- Nombre compuesto solo por espacios: se trata como vacío.
- Correo en mayúsculas: se acepta y se guarda en minúsculas.
- Correo que ya pertenece a una cuenta existente: el registro no se completa y se muestra
  "Ya existe una cuenta con este correo" junto al campo de correo.
- Contraseña cambiada después de confirmarla: la confirmación vuelve a validarse.
- Contraseña de más de 128 caracteres: se muestra "La contraseña no puede superar 128
  caracteres".
- Nombre de más de 80 caracteres: se muestra "El nombre no puede superar 80 caracteres".
- Correo de más de 254 caracteres: se considera inválido, con el mismo criterio y mensaje que el
  inicio de sesión.
- Varios clics seguidos en "Crear cuenta": solo se procesa un registro.
- El servicio de registro no está disponible: se muestra un mensaje general "No pudimos crear tu
  cuenta. Intenta más tarde." sin revelar detalles internos y conservando los datos.
- Casilla de términos desmarcada después de haberla marcado: el registro no procede y se muestra
  su mensaje.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE presentar un formulario con los campos Nombre completo, Correo
  electrónico, Contraseña y Confirmar contraseña, cada uno con su etiqueta visible.
- **FR-002**: El sistema DEBE presentar una casilla "Acepto los términos y condiciones",
  desmarcada por defecto.
- **FR-003**: El sistema DEBE exigir todos los campos y la aceptación de términos; un campo que
  solo contiene espacios se considera vacío.
- **FR-004**: El sistema DEBE validar el correo con el mismo criterio de formato que usa el inicio
  de sesión, sin distinguir mayúsculas y sin espacios periféricos, con un máximo de 254
  caracteres.
- **FR-005**: El sistema DEBE exigir una contraseña de entre 8 y 128 caracteres, con el mismo
  criterio que el inicio de sesión, sin recortar espacios.
- **FR-006**: El sistema DEBE exigir que la confirmación sea idéntica a la contraseña y volver a
  comprobarlo cuando cambie cualquiera de los dos campos.
- **FR-007**: El sistema DEBE limitar el nombre completo a 80 caracteres después de recortar
  espacios.
- **FR-008**: El sistema DEBE mostrar cada error de validación junto al campo afectado, al salir
  del campo o al enviar; si el campo ya muestra un error, DEBE actualizarlo mientras el usuario
  escribe y retirarlo cuando el valor se corrija.
- **FR-009**: Al enviar con errores, el sistema NO DEBE crear la cuenta, DEBE conservar los
  valores ingresados y DEBE mover el foco al primer campo con error.
- **FR-010**: El sistema DEBE validar todos los campos antes de intentar crear la cuenta.
- **FR-011**: Mientras el registro está en curso, el sistema DEBE indicar el estado de carga e
  impedir envíos adicionales.
- **FR-012**: El sistema NO DEBE crear una cuenta con un correo ya registrado y DEBE informarlo
  junto al campo de correo.
- **FR-013**: Tras un registro exitoso, el sistema DEBE llevar al usuario a la pantalla de inicio
  de sesión (`/login`) y mostrar encima del formulario un aviso de éxito que desaparece cuando el
  usuario empieza a escribir; el correo registrado DEBE aparecer prellenado y el foco en el campo
  de contraseña.
- **FR-021**: Mientras la página siga abierta, la cuenta creada DEBE permitir iniciar sesión con
  su correo y contraseña; no DEBE conservarse tras recargar la página.
- **FR-014**: El enlace "¿Ya tienes cuenta? Inicia sesión" DEBE llevar a la pantalla de inicio de
  sesión (`/login`).
- **FR-015**: Los botones "Google" y "Apple" DEBEN mostrar un aviso "Próximamente" sin modificar
  el formulario.
- **FR-016**: En escritorio, la pantalla DEBE mostrar el panel de marca y el formulario lado a
  lado; en móvil, solo el formulario.
- **FR-017**: La pantalla DEBE ser operable con teclado y lectores de pantalla y cumplir WCAG 2.1
  nivel AA: errores anunciados y asociados a su campo, foco visible y contraste suficiente.
- **FR-018**: Los campos de contraseña DEBEN ofrecer un control para mostrar u ocultar su
  contenido.
- **FR-019**: Los mensajes de error al usuario NO DEBEN revelar detalles internos del sistema, y
  la contraseña NO DEBE aparecer en mensajes, direcciones ni registros.
- **FR-020**: Si el servicio de registro falla, el sistema DEBE mostrar un mensaje general de
  error y conservar los datos ingresados.

### Key Entities

- **Solicitud de registro**: datos que el usuario envía: nombre completo, correo, contraseña,
  confirmación y aceptación de términos. Solo existe mientras se completa el formulario.
- **Cuenta**: resultado de un registro válido. Tiene nombre completo, correo (único, en
  minúsculas) y contraseña. Es la misma cuenta con la que luego se inicia sesión.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario nuevo completa el registro en menos de 1 minuto desde que abre la
  pantalla.
- **SC-002**: El 100 % de los intentos con datos inválidos (cada caso borde listado) es rechazado
  con un mensaje junto al campo correcto, y ninguno crea una cuenta.
- **SC-003**: El 100 % de los requisitos funcionales está cubierto por al menos una prueba
  automatizada identificable por su código (FR-xxx o escenario).
- **SC-004**: La pantalla no presenta infracciones de accesibilidad WCAG 2.1 AA en una revisión
  automatizada.
- **SC-005**: La pantalla se usa sin desplazamiento horizontal desde 320 px de ancho hasta
  escritorio.
- **SC-006**: El mensaje de error de validación aparece en menos de 1 segundo después de salir
  del campo o enviar el formulario.

## Assumptions

- Al igual que el inicio de sesión, es una demostración solo del lado del cliente: el registro se
  simula sin servidor ni base de datos y las cuentas creadas solo existen mientras la página
  sigue abierta.
- Las cuentas de demostración ya configuradas para el inicio de sesión cuentan como cuentas
  existentes para detectar correos repetidos.
- La contraseña no exige reglas de complejidad adicionales (mayúsculas, símbolos) más allá de la
  longitud; el negocio solo pidió un mínimo de 8 caracteres.
- El texto de términos y condiciones no forma parte de esta feature; la casilla solo registra la
  aceptación.
- Los textos visibles están en español y siguen el estilo de los mensajes del inicio de sesión.

### Fuera de alcance

- Verificación del correo electrónico.
- Registro real con Google o Apple.
- Guardar cuentas en un servidor o de forma permanente.
- Recuperar contraseña.
- Medidor de fuerza de contraseña o reglas de complejidad.
- Página con el texto de términos y condiciones.
