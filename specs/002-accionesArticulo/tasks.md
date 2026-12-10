Las tareas van en orden de dependencia: cada una se apoya en las anteriores. Cada tarea indica los RF que cubre y una línea **Hecho cuando:** verificable.

## Fase 1 - Lógica pura (`js/logica.js`)

- [x] **T1. Añadir `tiposDisponibles`, `etiquetaConfirmacion` y `esNombreVacio` a `js/logica.js`**
  - Archivos: `js/logica.js`
  - Depende de: ninguna
  - RF: RF-1, RF-4, RF-5
  - Implementar las tres funciones puras y exportarlas en el bloque `module.exports`; reutilizar `crearIndiceArticulos`, `etiquetaArticulo` y `idsConHistorial` sin duplicarlas.
  - **Hecho cuando:** `node --check js/logica.js` pasa y, con pruebas de Node, `tiposDisponibles([])` devuelve `[]`, `tiposDisponibles([Libro, DVD, Libro])` devuelve `[DVD, Libro]`, `etiquetaConfirmacion({ codigo: 'COD-1', nombre: 'Título' })` devuelve `'COD-1 - Título'`, `etiquetaConfirmacion(null)` devuelve `''`, y `esNombreVacio('', '   ', null)` devuelve `true` mientras `esNombreVacio('X')` devuelve `false`.

- [x] **T2. Crear `tests/accionesArticulo.test.js` con pruebas de las nuevas funciones y batería de regresión**
  - Archivos: `tests/accionesArticulo.test.js`
  - Depende de: T1
  - RF: RF-1, RF-2, RF-4, RF-5, RF-6, RF-7
  - Crear el archivo de pruebas con `node:test` + `node:assert/strict`: casos de `tiposDisponibles`, `etiquetaConfirmacion` y `esNombreVacio`, más regresión de `crearIndiceArticulos`, `etiquetaArticulo` y `idsConHistorial`.
  - **Hecho cuando:** `node --test` pasa (todas las pruebas en verde) y `node --check js/logica.js` pasa.

## Fase 2 - HTML, CSS y controladores

- [x] **T3. Añadir los dos modales al `index.html` y sus estilos en `css/styles.css`; subir `?v=7` a `?v=8` en `index.html`**
  - Archivos: `index.html`, `css/styles.css`
  - Depende de: T2
  - RF: RF-1, RF-2, RF-3, RF-4, RF-5
  - Añadir al final del `<body>` el modal de edición (`#modal-edicion-articulo`) con campo de solo lectura para el código, campo de texto para el nombre, select para el tipo con las opciones de `tiposDisponibles`, y botones «Cancelar» y «Guardar»; y el modal de confirmación de borrado (`#modal-borrado-articulo`) con el texto «Se va a eliminar el artículo "Codigo - Nombre". ¿Estás seguro?» y botones «Borrar» y «Cancelar». Añadir en `css/styles.css` los estilos del contenedor `.modal` y sus subclases. Subir la versión anti-caché a `?v=8`.
  - **Hecho cuando:** el HTML contiene los dos modales con `role="dialog"` y `aria-labelledby` hacia el título, y `css/styles.css` define el contenedor `.modal` y sus subclases.

- [x] **T4. Conectar los controladores de los modales en `js/app.js`**
  - Archivos: `js/app.js`
  - Depende de: T1, T3
  - RF: RF-1, RF-2, RF-3, RF-4, RF-5
  - Implementar en `js/app.js` la apertura del modal de edición desde la acción «Editar» (precargado con el código, nombre y tipo actuales), el guardado con las validaciones de `esNombreVacio` y tipo obligatorio, el descarte con «Cancelar», la apertura del modal de confirmación de borrado desde la acción «Borrar», el descarte con «Cancelar» y la eliminación del artículo y todos sus préstamos con «Borrar».
  - **Hecho cuando:** con datos de prueba, pulsar «Editar» en una fila abre el modal precargado; con el nombre vacío o sin tipo seleccionado el modal no se guarda; «Cancelar» descarta; pulsar «Borrar» muestra el modal con el texto de confirmación y los botones «Borrar»/«Cancelar»; «Cancelar» no borra; «Borrar» elimina el artículo y sus préstamos; `node --check js/app.js` pasa.

## Fase 3 - Acción «Historial» y actualización

- [x] **T5. Adaptar la acción «Historial» de la tabla del Catálogo**
  - Archivos: `js/app.js`
  - Depende de: T1, T2
  - RF: RF-6, RF-7
  - Adaptar `manejarAccionCatalogo` para la acción `historial`: cambiar a la pestaña Historial, limpiar los filtros de esa sección y establecer el buscador de artículo del Historial con el valor de la etiqueta completa del artículo (`etiquetaArticulo`); si el artículo no tiene préstamos, mostrar el mensaje «Este artículo no tiene registros en el historial».
  - **Hecho cuando:** con datos de prueba, pulsar «Historial» en una fila lleva a la sección Historial con el buscador de artículo con la etiqueta completa (por ejemplo, «LIB-001 · Don Quijote») y la tabla con solo los préstamos de ese artículo; para un artículo sin préstamos, el mensaje indicado aparece.

- [x] **T6. Verificar la actualización inmediata tras modificar o borrar**
  - Archivos: ninguno (solo verificación)
  - Depende de: T4, T5
  - RF: RF-8
  - Comprobar con datos de prueba que tras guardar el modal de edición o después de borrar un artículo, la tabla del Catálogo y las opciones de tipo se actualizan sin recargar, y que si el tipo anterior deja de tener ningún artículo, esa opción se retira de las opciones de tipo.
  - **Hecho cuando:** tras modificar o borrar sin recargar, la tabla del Catálogo y las opciones de tipo reflejan los cambios, incluida la retirada del tipo sin artículos.

## Fase 4 - Documentación

- [x] **T7. Actualizar `README.md`, `docs/AGENTS.md` y `docs/MEMORY.md`**
  - Archivos: `README.md`, `docs/AGENTS.md`, `docs/MEMORY.md`
  - Depende de: T1, T2, T3, T4, T5, T6
  - RF: todos los RF (constitución: toda función visible está en `README.md` y toda regla de mantenimiento en `AGENTS.md`)
  - Documentar las nuevas acciones y modales, actualizar la estructura de archivos, los comandos y la regla del anti-caché (ya en `?v=8`).
  - **Hecho cuando:** los tres archivos reflejan las nuevas funcionalidades y el estado actual del proyecto.
