# Especificación 002 — Acciones de artículo en el Catálogo

| Campo | Valor |
| --- | --- |
| Identificador | 002-accionesArticulo |
| Versión | 1.0 |
| Fecha | 10 de diciembre 2026 |
| Estado | Pendiente de planificación |

## 1. Contexto y objetivo

En la sección Catálogo, cada fila de artículo ofrece acciones: «Editar», «Historial» y «Borrar». Hoy, «Editar» abre el formulario de creación con los datos del artículo precargados, y «Borrar» muestra el `confirm()` nativo del navegador. Además, la acción «Historial» lleva a la sección de Historial sin aplicar ningún filtro, por lo que el usuario no puede ir directamente a la consulta del artículo.

El objetivo es:

- Sustituir la edición directa en el formulario por un modal propio que solo permita modificar el **nombre** y el **tipo** del artículo (el código no se puede cambiar).
- Sustituir el `confirm()` nativo por un modal de confirmación propio, que informa de que se eliminarán también los préstamos del artículo.
- Hacer que la acción «Historial» de una fila del Catálogo lleve a la sección de Historial con el filtro de búsqueda ya aplicado al artículo.

El resultado esperado es que cualquier persona que gestione la biblioteca pueda modificar un artículo con un modal acotado, confirmar un borrado con un aviso claro, y consultar el historial de un artículo concreto desde su fila en el Catálogo.

## 2. Usuarios

- **Bibliotecario/a:** necesita corregir el nombre o el tipo de un artículo registrado, confirmar un borrado consciente (sabiendo que se pierden sus préstamos) y saltar directamente a la consulta del historial de un artículo.
- **Persona responsable de la biblioteca:** revisa y corrige datos de los artículos, y comprueba el historial de un artículo concreto sin entrar en el Catálogo.

Ambos perfiles usan la misma interfaz y no requieren conocimientos técnicos.

## 3. Historias de usuario

- **HU-1 — Editar un artículo con un modal.** Como bibliotecario/a, quiero pulsar «Editar» en una fila del Catálogo y poder cambiar solo el nombre y el tipo del artículo, sin poder modificar el código.
- **HU-2 — Confirmar un borrado con un modal propio.** Como bibliotecario/a, quiero pulsar «Borrar» en una fila y confirmar el borrado en un modal que advierte que se eliminarán también los préstamos del artículo.
- **HU-3 — Ir al historial de un artículo.** Como bibliotecario/a, quiero pulsar «Historial» en una fila del Catálogo y que el Historial se abra con el filtro de búsqueda ya aplicado a ese artículo.
- **HU-4 — Manejar los errores del modal de edición.** Como bibliotecario/a, quiero saber si el modal de edición no se puede guardar (por ejemplo, con el nombre vacío) y poder corregirlo.

## 4. Requisitos funcionales

### RF-1 — Modal de edición del artículo

**Criterios de aceptación:**

- *Evento:* Al pulsar «Editar» en la fila de un artículo del Catálogo, el sistema abre un modal que permite modificar el nombre y el tipo del artículo.
- *Ubicuo:* El modal muestra un campo para el nombre y un campo para el tipo; el código del artículo aparece como solo lectura (no editable).
- *Ubicuo:* El tipo se selecciona en un select que ofrece los tipos disponibles actualmente (los tipos presentes en los artículos registrados, sin duplicados).
- *Evento:* Al guardar el modal con los valores válidos, el sistema guarda el cambio y cierra el modal.

### RF-2 — El código no se puede cambiar

**Criterios de aceptación:**

- *Ubicuo:* El campo del código en el modal está deshabilitado (o de solo lectura) y su valor no se modifica al guardar.
- *Evento:* Al guardar, el código del artículo permanece igual.

### RF-3 — Cancelar el modal de edición

**Criterios de aceptación:**

- *Evento:* Al pulsar «Cancelar» en el modal de edición, el sistema descarta los cambios y cierra el modal sin modificar los datos del artículo.

### RF-4 — Validaciones al guardar el modal de edición

**Criterios de aceptación:**

- *Estado:* Si el nombre queda vacío, el sistema muestra un mensaje de error y no cierra el modal; el artículo no se modifica.
- *Ubicuo:* El tipo es obligatorio y debe seleccionarse en el select; si no hay selección, el sistema muestra un mensaje de error y no cierra el modal.
- *Evento:* Al guardar con el nombre no vacío y el tipo seleccionado, el sistema actualiza el nombre y el tipo del artículo.

### RF-5 — Modal de confirmación de borrado

**Criterios de aceptación:**

- *Evento:* Al pulsar «Borrar» en la fila de un artículo del Catálogo, el sistema muestra un modal de confirmación propio de la aplicación (no el `confirm()` nativo).
- *Ubicuo:* El modal muestra el artículo como «código - nombre» y advierte que se eliminarán también los préstamos de ese artículo; el texto de la pregunta es «Se va a eliminar el artículo "Codigo - Nombre". ¿Estás seguro?»
- *Ubicuo:* El modal ofrece dos botones: «Borrar» y «Cancelar».
- *Evento:* Al pulsar «Cancelar», el sistema descarta la eliminación y cierra el modal sin modificar los datos.
- *Evento:* Al pulsar «Borrar», el sistema elimina el artículo y todos sus préstamos.

### RF-6 — Acción «Historial» desde el Catálogo

**Criterios de aceptación:**

- *Evento:* Al pulsar «Historial» en la fila de un artículo del Catálogo, el sistema cambia a la pestaña Historial, limpia los filtros de esa sección y aplica el filtro de búsqueda con la etiqueta completa del artículo en el buscador de artículo del Historial.
- *Ubicuo:* La etiqueta completa es «código · nombre» (por ejemplo, «LIB-001 · Don Quijote»).
- *Evento:* El buscador de artículo queda con ese texto y la tabla del Historial muestra únicamente los préstamos de ese artículo.

### RF-7 — Artículo sin historial al pulsar «Historial»

**Criterios de aceptación:**

- *No deseado:* Si el artículo no tiene préstamos, al pulsar «Historial» el sistema muestra el mensaje «Este artículo no tiene registros en el historial».

### RF-8 — Actualización de la interfaz tras modificar o borrar

**Criterios de aceptación:**

- *Evento:* Tras guardar el modal de edición o después de borrar un artículo, el sistema actualiza la tabla del Catálogo y las opciones de tipo según los nuevos datos de forma inmediata, sin necesidad de recargar.
- *Evento:* Si el tipo de un artículo cambia y el tipo anterior deja de tener ningún artículo, el sistema retira esa opción de tipo.

### RF-9 — Nombres repetidos

**Criterios de aceptación:**

- *Ubicuo:* El sistema identifica los artículos por su código; dos artículos pueden compartir el mismo nombre.
- *Evento:* Al editar, el nuevo nombre puede coincidir con el de otro artículo; no se produce error y el artículo sigue siendo identificable por su código.

## 5. Requisitos no funcionales

- **RNF-1 — Idioma:** todas las etiquetas, mensajes, botones y textos del modal y de confirmación están en español; solo quedan en inglés las palabras propias de HTML, CSS y JavaScript.
- **RNF-2 — Texto escapado:** todo texto introducido por el usuario se escapa antes de mostrarse en el DOM (constitución).
- **RNF-3 — Sin dependencias:** la funcionalidad se implementa con HTML, CSS y JavaScript clásico, sin herramientas externas.
- **RNF-4 — Datos a salvo:** los cambios del modal de edición y el borrado se guardan en el `localStorage`; nada sale del navegador.
- **RNF-5 — Accesibilidad básica:** el modal de edición y el de confirmación deben poder operarse con teclado (Tab para mover entre los campos y los botones, Enter para activar el botón principal) y deben tener etiquetas visibles.

## 6. Casos límite

- El nombre del modal de edición queda vacío.
- El usuario pulsa «Cancelar» en el modal de edición con cambios sin guardar.
- El usuario pulsa «Cancelar» en el modal de confirmación de borrado sin borrar.
- El borrado se confirma para un artículo que no tiene préstamos.
- El borrado se confirma para un artículo que tiene préstamos (se eliminan también).
- Dos artículos comparten el mismo nombre.
- El tipo de un artículo cambia y el tipo anterior deja de tener ningún artículo (la opción desaparece de las opciones de tipo).
- La acción «Historial» se pulsa para un artículo que no tiene préstamos.
- La acción «Historial» se pulsa para un artículo inexistente (no debería ocurrir porque la acción solo está disponible en filas existentes).

## 7. Fuera de alcance

- No se puede modificar el código de un artículo desde el modal de edición.
- No se puede editar ni borrar préstamos desde el modal de edición.
- No se cambia el buscador de Préstamos, el buscador del Catálogo ni el filtro por tipo del Catálogo.
- No se añaden nuevos tipos de artículo más allá de los disponibles actualmente.
- No se modifica el diseño de los modales (eso pertenece al plan).
- No se persiste la apertura de los modales.

## 8. Criterios de finalización

- [ ] Al pulsar «Editar» en una fila del Catálogo se abre un modal que permite modificar solo el nombre y el tipo; el código no se puede cambiar.
- [ ] Pulsar «Cancelar» en el modal de edición descarta los cambios y cierra el modal sin tocar los datos.
- [ ] El nombre no puede quedar vacío y el tipo debe estar seleccionado; en caso contrario, el modal no se guarda.
- [ ] Al pulsar «Borrar» en una fila se muestra un modal propio que indica que se eliminarán también los préstamos del artículo, con botones «Borrar» y «Cancelar».
- [ ] Pulsar «Borrar» elimina el artículo y todos sus préstamos.
- [ ] Pulsar «Historial» en una fila lleva a la sección Historial, limpia los filtros y aplica el filtro de búsqueda con la etiqueta completa del artículo («código · nombre»).
- [ ] Si el artículo no tiene historial, se muestra el mensaje «Este artículo no tiene registros en el historial».
- [ ] Tras modificar o borrar un artículo, la tabla del Catálogo y las opciones de tipo se actualizan sin recargar.
- [ ] Los nombres repetidos no generan error; los artículos se identifican por su código.

## 9. Dudas abiertas

Ninguna. Las tres dudas se resolvieron: el mensaje del Historial es «Este artículo no tiene registros en el historial», el texto del modal de borrado es «Se va a eliminar el artículo "Codigo - Nombre". ¿Estás seguro?» con botones «Borrar» y «Cancelar», y la interfaz se actualiza de inmediato tras modificar o borrar un artículo sin recargar.
