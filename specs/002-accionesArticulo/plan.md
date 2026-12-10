# Plan técnico 002 — Acciones de artículo en el Catálogo

Este plan acompaña a `specs/002-accionesArticulo/spec.md`. Respeta la constitución: HTML/CSS/JavaScript clásico sin dependencias, lógica pura separada de la interfaz, todo en español, datos en `localStorage`, texto escapado y pruebas con `node --test` (sin herramientas externas). Cada parte indica qué RF cubre.

## 1. Archivos: creación y modificación

| Archivo | Estado | Responsabilidad |
| --- | --- | --- |
| `specs/002-accionesArticulo/plan.md` | Crear | Este plan técnico. |
| `index.html` | Modificar | Añadir los dos modales al final del `<body>`: el de edición del artículo (`#modal-edicion-articulo`) y el de confirmación de borrado (`#modal-borrado-articulo`). Los botones «Editar», «Historial» y «Borrar» de la tabla del Catálogo ya existen (tienen `data-accion` y `data-id`); se conservan sin cambios. |
| `js/logica.js` | Modificar | Añadir las funciones puras nuevas (`tiposDisponibles`, `etiquetaConfirmacion`, `esNombreVacio`) y exportarlas en el bloque de `module.exports`. Reutilizar `crearIndiceArticulos`, `etiquetaArticulo`, `idsConHistorial` y `normalizarTexto`. |
| `js/app.js` | Modificar | Añadir los controladores de los dos modales (abrir, guardar, cancelar, confirmar borrado) y adaptar `manejarAccionCatalogo` para las acciones `editar`, `borrar` y `historial`. El resto de la lógica de negocio sigue en `js/logica.js`; solo las funciones `renderizar*` y los eventos escriben en el DOM. |
| `css/styles.css` | Modificar | Añadir los estilos de los modales: contenedor `.modal`, cabecera, cuerpo, acciones y mensajes de error. |
| `tests/accionesArticulo.test.js` | Crear | Pruebas automáticas con `node --test` de las funciones puras nuevas, más una batería de regresión de las funciones existentes que se reutilizan. |
| `README.md` | Modificar | Documentar las nuevas acciones y modales. |
| `docs/AGENTS.md` | Modificar | Actualizar la estructura de archivos, los comandos y la regla del anti-caché (`?v=7` pasa a `?v=8`). |
| `docs/MEMORY.md` | Modificar | Actualizar el estado y las decisiones del proyecto. |

## 2. Funciones puras de lógica necesarias

Las funciones que se reutilizan sin cambios:

- `crearIndiceArticulos(articulos)`: construye el mapa de artículos por `id`; se usa para obtener un artículo por su id (edición, borrado, acción «Historial»). (RF-1, RF-5)
- `etiquetaArticulo(articulo)`: devuelve «código · nombre»; se usa para establecer el filtro de búsqueda del Historial al pulsar «Historial» (RF-6). (RF-6)
- `idsConHistorial(prestamos)`: devuelve los ids de los artículos que tienen al menos un préstamo; se usa para comprobar si un artículo tiene historial (RF-7). (RF-7)
- `normalizarTexto(texto)`: base de las comparaciones; se usa si en el futuro se comparan textos de los modales. (RF-4)

Funciones nuevas a añadir en `js/logica.js`:

- `tiposDisponibles(articulos)`: devuelve los tipos únicos de todos los artículos, ordenados alfabéticamente en español. Se usa para el select del modal de edición (RF-1).
- `etiquetaConfirmacion(articulo)`: devuelve «código - nombre»; se usa en el texto del modal de confirmación de borrado (RF-5).
- `esNombreVacio(nombre)`: devuelve `true` si el nombre es `null`, `undefined` o una cadena que, tras trim, está vacía. Se usa en la validación del modal de edición (RF-4).

Nota: ninguna de estas funciones nuevas depende de la fecha. Las funciones que calculan estados reciben `hoy` como parámetro (por ejemplo, `estadoPrestamo(prestamo, hoy)`), siguiendo la convención del archivo.

## 3. Algoritmo del mapa (en pseudocódigo)

El mapa necesario es el **índice de artículos por id**, que se construye a partir de `datos.articulos`. Pseudocódigo:

```
Algoritmo construirIndiceDeArticulos(articulos)
  mapa = objeto vacío
  para cada articulo en articulas:
    mapa[articulo.id] = articulo
  fin para
  devolver mapa
```

Con ese mapa, se obtiene un artículo por su id con:

```
Algoritmo obtenerArticuloPorId(indice, id)
  si id existe en indice:
    devolver indice[id]
  fin si
  devolver vacío
```

Además, para el modal de confirmación de borrado se necesita la etiqueta «código - nombre», que se construye así:

```
Algoritmo etiquetaConfirmacion(articulo)
  si no existe articulo:
    devolver cadena vacía
  fin si
  devolver articulo.codigo + ' - ' + articulo.nombre
```

## 4. Cómo se pinta en la interfaz

- **Modal de edición** (`#modal-edicion-articulo`): contenedor con clase `modal`, `role="dialog"` y `aria-labelledby` hacia el título. Contiene:
  - un campo de solo lectura para el código del artículo (su valor no cambia al guardar, RF-2);
  - un campo de texto para el nombre (con label «Nombre»). Si al intentar guardar el nombre queda vacío, se muestra un mensaje de error bajo el campo y el modal no se cierra (RF-4);
  - un select para el tipo (con label «Tipo») cuyas opciones se generan a partir de `tiposDisponibles(articulos)`; el tipo es obligatorio: si no hay selección, se muestra un mensaje de error y el modal no se cierra (RF-4);
  - botones «Cancelar» y «Guardar». «Cancelar» descarta los cambios y cierra el modal (RF-3).
- **Modal de confirmación de borrado** (`#modal-borrado-articulo`): muestra el texto «Se va a eliminar el artículo "Codigo - Nombre". ¿Estás seguro?» (construido con `etiquetaConfirmacion`) y advierte que se eliminarán también los préstamos del artículo; botones «Borrar» y «Cancelar». «Cancelar» descarta; «Borrar» elimina el artículo y todos sus préstamos (RF-5).
- **Interacción «Historial» desde el Catálogo**: al pulsar el botón «Historial» de una fila, se cambia a la pestaña Historial, se limpian los filtros de esa sección y se establece el buscador de artículo del Historial con el valor de la etiqueta completa del artículo (por ejemplo, «LIB-001 · Don Quijote», construida con `etiquetaArticulo`). Si el artículo no tiene préstamos, en lugar del buscador se muestra el mensaje «Este artículo no tiene registros en el historial» (RF-7).

## 5. Decisiones técnicas (y su alternativa descartada)

1. **Lógica en `js/logica.js` y solo `renderizar*`/eventos en `js/app.js`.** Alternativa descartada: poner la lógica de los modales en `app.js`. Motivo: la constitución exige separación lógica/interfaz.
2. **Se reutiliza `crearIndiceArticulos` para el mapa por id.** Alternativa descartada: buscar el artículo con un `find` en cada caso (O(n) y duplicado). Motivo: ya existe y se usa en el resto de la lógica.
3. **El buscador del Historial se rellena con la etiqueta completa «código · nombre».** Alternativa descartada: usar solo el código o solo el nombre. Motivo: la etiqueta completa coincide con lo que muestran las sugerencias y con el criterio de RF-6.
4. **El select del modal de edición se genera con `tiposDisponibles(articulos)` (tipos únicos, orden alfabético en español).** Alternativa descartada: tipos fijos o estáticos. Motivo: debe reflejar los datos actuales.
5. **El texto del modal de confirmación se construye con `etiquetaConfirmacion(articulo)`.** Alternativa descartada: el texto genérico «¿Estás seguro?». Motivo: el spec pide indicar el artículo.
6. **Para el caso de artículo sin historial al pulsar «Historial», se muestra el mensaje de RF-7.** Alternativa descartada: mostrar el estado vacío por filtros (mensaje de RF-10). Motivo: RF-7 es más específico para este caso.
7. **El código del modal de edición aparece como solo lectura.** Alternativa descartada: campo editable. Motivo: el código no se puede cambiar (RF-2).
8. **Se sube `?v=7` a `?v=8` en `index.html`.** Alternativa descartada: no subir la versión. Motivo: la regla de mantenimiento del anti-caché.

## 6. Estrategia de tests con `node --test`

Nuevo archivo: `tests/accionesArticulo.test.js`. Se importan las funciones desde `../js/logica.js` y se prueban con `node:test` + `node:assert/strict`.

Casos:

- `tiposDisponibles`:
  - con `[]` devuelve `[]`;
  - con artículos `[Libro, DVD, Libro]` devuelve `[DVD, Libro]` (sin duplicados, orden alfabético en español).
- `etiquetaConfirmacion`:
  - con un artículo devuelve «código - nombre»;
  - con `null` o `undefined` devuelve `''`.
- `esNombreVacio`:
  - `''`, `'   '` y `null` devuelven `true`;
  - `'X'` devuelve `false`.
- Batería de regresión (funciones existentes que se reutilizan):
  - `crearIndiceArticulos` indexa por id;
  - `etiquetaArticulo` devuelve «código · nombre»;
  - `idsConHistorial` devuelve los ids de artículos con préstamos.

Ejecución: `node --test` (todas las pruebas del proyecto deben pasar) y, si hay Node, `node --check js/logica.js` y `node --check js/app.js`.

## Cobertura de RF por parte

| RF | Parte de la plan que lo cubre |
| --- | --- |
| RF-1 | Sección 4 (modal de edición) y Sección 2 (`tiposDisponibles`) |
| RF-2 | Sección 4 (campo de solo lectura) y Sección 2 |
| RF-3 | Sección 4 (botones «Cancelar» / «Guardar») |
| RF-4 | Sección 2 (`esNombreVacio`) y Sección 4 (mensajes de error) |
| RF-5 | Sección 4 (modal de confirmación) y Sección 2 (`etiquetaConfirmacion`) |
| RF-6 | Sección 4 (establecer el buscador con `etiquetaArticulo`) |
| RF-7 | Sección 4 (mensaje «Este artículo no tiene registros en el historial») |
| RF-8 | Sección 4 (actualización inmediata) |
| RF-9 | Sección 2 y Sección 4 (identificación por código; el select de tipo se basa en `tiposDisponibles`) |
