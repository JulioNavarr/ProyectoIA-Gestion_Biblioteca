# Tareas 003 — Importar y exportar el catálogo en CSV

| Campo | Valor |
| --- | --- |
| Especificación | `specs/003-importarExportarCSV/spec.md` v1.1 |
| Plan | `specs/003-importarExportarCSV/plan.md` |
| Fecha | 11 de diciembre de 2026 |
| Total de tareas | 10 |
| Estimación por tarea | 20–30 minutos |
| Dependencias nuevas | Ninguna |

Las tareas van en orden de dependencia: cada una se apoya en las anteriores. Cada tarea indica los RF que cubre y una línea **Hecho cuando:** verificable.

## Fase 1 — Lógica pura (`js/logica.js`)

- [x] **T1. Añadir la generación del CSV y el nombre del archivo a `js/logica.js`**
  - Archivos: `js/logica.js`
  - Depende de: ninguna
  - RF: RF-2, RF-3, RF-4
  - Implementar `TIPOS_ARTICULO`, `protegerFormula`, `quitarMarcaFormula`, `escaparCampoCSV`, `generarCSV(articulos)` y `nombreArchivoCatalogo(hoy)`, exportarlos en `module.exports` y respetar BOM, cabecera, punto y coma, CRLF final, orden del catálogo y ausencia de estado.
  - **Hecho cuando:** `node --check js/logica.js` pasa; `generarCSV([])` devuelve BOM + `Código;Nombre;Tipo` + CRLF; `generarCSV` con dos artículos conserva su orden y termina en CRLF; `nombreArchivoCatalogo('2026-12-11')` devuelve `catalogo-2026-12-11.csv`.

- [x] **T2. Añadir el análisis del CSV a `js/logica.js`**
  - Archivos: `js/logica.js`
  - Depende de: T1
  - RF: RF-5, RF-6, RF-13
  - Implementar `analizarCSV(texto)` con recorrido carácter a carácter: BOM, CRLF/LF/CR, campos entrecomillados con `;`, comillas escapadas y saltos de línea, líneas vacías, cabecera repetida, cabecera exacta `Código;Nombre;Tipo` y detección de archivo vacío, sin cabecera o con comillas sin cerrar. Exportarla en `module.exports`.
  - **Hecho cuando:** `node --check js/logica.js` pasa; un texto con BOM, cabecera y dos filas devuelve `reconocido: true` y dos filas; un campo `"A;B"` se lee como un solo campo; una cabecera en minúsculas o un entrecomillado sin cerrar devuelven `reconocido: false`; las líneas vacías y la cabecera repetida no cuentan como filas.

- [x] **T3. Añadir validación, planificación y resumen de la importación**
  - Archivos: `js/logica.js`
  - Depende de: T2
  - RF: RF-7, RF-8, RF-9, RF-10, RF-12
  - Implementar `validarFilaArticulo(fila)`, `planificarImportacion(filas, articulosExistentes)` y `textoResumenImportacion(plan, momento)`: tres campos exactos, recorte de espacios, retirada de la marca de fórmula, campos obligatorios, tipo exacto entre los seis, longitudes 20/80 con la regla del formulario, validación antes que duplicados y contadores de importables, omitidas y rechazadas.
  - **Hecho cuando:** `node --check js/logica.js` pasa; una fila inválida seguida de otra válida con el mismo código importa la segunda; un código existente con otras mayúsculas y un código repetido en el archivo se cuentan como omitidos; las filas con tipo `libro`, campos vacíos o longitudes superadas se cuentan como rechazadas; `textoResumenImportacion` refleja los tres contadores en singular y plural.

## Fase 2 — Pruebas automáticas

- [x] **T4. Crear `tests/importarExportar.test.js` con generación, análisis e ida y vuelta**
  - Archivos: `tests/importarExportar.test.js`
  - Depende de: T1, T2
  - RF: RF-2, RF-3, RF-4, RF-6
  - Crear el archivo con `node:test`, `node:assert/strict` y `require('../js/logica.js')`; cubrir catálogo vacío, orden, CRLF final, entrecomillado de `;`, comillas y saltos de línea, protección de fórmulas, BOM, cabecera válida e inválida, líneas vacías, líneas con separadores, cabecera repetida, comillas sin cerrar, nombre del archivo y la ida y vuelta `analizarCSV(generarCSV(articulos))`.
  - **Hecho cuando:** `node --test tests/importarExportar.test.js` pasa en verde con los bloques de generación, análisis e ida y vuelta, y `node --check js/logica.js` sigue pasando.

- [x] **T5. Ampliar las pruebas con validación, duplicados, contadores y resumen**
  - Archivos: `tests/importarExportar.test.js`
  - Depende de: T3, T4
  - RF: RF-7, RF-8, RF-9, RF-10, RF-11, RF-12
  - Añadir casos de filas de 2 y 4 campos, campos vacíos, tipos no admitidos, límites 20/80 y emoji, duplicados en catálogo y en archivo, primera aparición inválida y segunda válida, mezcla de válidas/omitidas/rechazadas, archivo solo con cabecera, todos rechazados, todos omitidos, resumen previo y final, y no mutación de las entradas.
  - **Hecho cuando:** `node --test` pasa en verde con la batería completa del proyecto, incluidos los casos nuevos de contadores y resumen, y las pruebas existentes de Historial y acciones de artículo siguen pasando.

## Fase 3 — Estructura, estilos y controladores

- [x] **T6. Añadir las acciones, el selector, el resultado y el modal de importación a `index.html`**
  - Archivos: `index.html`
  - Depende de: T3
  - RF: RF-1, RF-5, RF-10, RF-11, RF-12, RF-13
  - Añadir en el Catálogo la barra con `#boton-exportar-catalogo`, `#boton-importar-catalogo`, el `#archivo-importar` oculto, el párrafo `#resultado-importacion` con `role="status"` y el modal `#modal-importacion` con nombre de archivo, resumen, nota, error y botones confirmar/cancelar/cerrar. Subir todas las referencias de `?v=10` a `?v=11`.
  - **Hecho cuando:** todos los identificadores del plan aparecen una sola vez en `index.html`, el modal tiene `role="dialog"` y `aria-labelledby`, el input de archivo está oculto, la barra de acciones está fuera de la tabla y `index.html` carga CSS y JS con `?v=11`.

- [x] **T7. Estilizar la barra de acciones, el resultado y el modal de importación**
  - Archivos: `css/styles.css`
  - Depende de: T6
  - RF: RF-1, RF-10, RNF-6
  - Reutilizar `.modal`, `.modal__contenido`, `.modal__acciones`, `.boton` y `.tarjeta`; añadir la barra de acciones del Catálogo, el párrafo de resultado, el resumen con los contadores y los ajustes móviles, usando las variables de tema existentes.
  - **Hecho cuando:** la barra y el modal se ven correctamente en escritorio, a 390 px y en tema claro y oscuro; el modal no provoca desbordamiento horizontal; los botones se apilan en móvil; no se duplican estilos de `.modal` existentes.

- [x] **T8. Implementar la exportación, la lectura del archivo y el resumen previo en `js/app.js`**
  - Archivos: `js/app.js`
  - Depende de: T2, T3, T6, T7
  - RF: RF-1, RF-2, RF-5, RF-6, RF-10, RF-13
  - Añadir el estado `importacionPendiente`, el manejador de «Exportar CSV» con `generarCSV`, `nombreArchivoCatalogo` y descarga por `Blob`; el manejador de «Importar CSV» que activa el input; la lectura con `arrayBuffer` y `TextDecoder('utf-8', { fatal: true })`; el análisis con `analizarCSV`; la planificación con `planificarImportacion`; la apertura del modal con el resumen previo; y los errores de codificación o formato. Vaciar el input tras cada selección.
  - **Hecho cuando:** con datos de prueba, «Exportar CSV» descarga `catalogo-AAAA-MM-DD.csv` con todo el catálogo; «Importar CSV» abre el selector; un archivo válido abre el modal con los tres contadores; un archivo con cabecera incorrecta o codificación no UTF-8 muestra un error y no abre el modal; cancelar el selector no cambia nada; `node --check js/app.js` pasa.

- [x] **T9. Implementar la confirmación atómica, la cancelación y la actualización**
  - Archivos: `js/app.js`
  - Depende de: T8
  - RF: RF-7, RF-8, RF-9, RF-10, RF-11, RF-12, RF-13
  - Implementar «Cancelar» y «Cerrar»; «Confirmar importación» con `crearArticulo` para cada importable, guardado del estado candidato con `guardarDatos` antes de asignar `datos`, error dentro del modal si falla el guardado; limpieza de `#buscar` y `#filtro-tipo` solo si se importa algo; cierre del modal; resumen final en `#resultado-importacion`; y `renderizarTodo()`. No modificar `js/storage.js`.
  - **Hecho cuando:** con datos de prueba, confirmar añade solo las filas válidas, omite los duplicados y rechaza las inválidas con los contadores correctos; los artículos existentes y sus préstamos no cambian; los importados aparecen en Catálogo e Inicio sin recargar; búsqueda y filtro se limpian tras importar; cancelar no modifica nada; los importados persisten al recargar; un fallo forzado de `guardarDatos` (por ejemplo, desde la consola del navegador) no añade artículos y muestra el error; `node --check js/app.js` pasa.

## Fase 4 — Documentación y cierre

- [x] **T10. Actualizar `README.md`, `docs/AGENTS.md` y `docs/MEMORY.md` y verificar el cierre**
  - Archivos: `README.md`, `docs/AGENTS.md`, `docs/MEMORY.md`
  - Depende de: T1, T2, T3, T4, T5, T6, T7, T8, T9
  - RF: RF-1 a RF-13 (documentación y verificación)
  - Documentar la exportación completa y el formato CSV (`;`, cabecera, UTF-8 con BOM, CRLF, sin estado, reimportable), la importación aditiva, los duplicados, la validación, el resumen y la confirmación; añadir `tests/importarExportar.test.js` a la estructura y `?v=11` a la regla anti-caché de `AGENTS.md`; registrar estado, decisiones y aprendizajes en `MEMORY.md` sin superar ~50 líneas. Ejecutar la verificación completa y la prueba manual.
  - **Hecho cuando:** los tres documentos describen la funcionalidad y el estado actual; `node --check js/storage.js`, `node --check js/logica.js` y `node --check js/app.js` pasan; `node --test` está en verde; la prueba manual de la tabla 7.2 del plan se ha realizado sin errores de consola; se comprobaron tema claro/oscuro, móvil, 1.000 filas, tildes y emojis; y se borraron los datos de prueba de `localStorage`.

## Matriz rápida de cobertura

| RF | Tareas |
| --- | --- |
| RF-1 | T6, T8, T9 |
| RF-2 | T1, T4, T8 |
| RF-3 | T1, T4 |
| RF-4 | T1, T4 |
| RF-5 | T2, T6, T8 |
| RF-6 | T2, T4, T8 |
| RF-7 | T3, T5, T9 |
| RF-8 | T3, T5, T9 |
| RF-9 | T3, T5, T9 |
| RF-10 | T3, T5, T6, T8, T9 |
| RF-11 | T5, T6, T9 |
| RF-12 | T3, T5, T6, T9 |
| RF-13 | T2, T4, T6, T8, T9 |
| Documentación y verificación | T10 |
