# Tareas 001 — Filtros del Historial

| Campo | Valor |
| --- | --- |
| Especificación | `specs/001-filtroHistorial/spec.md` v1.1 |
| Plan | `specs/001-filtroHistorial/plan.md` |
| Fecha | 10 de diciembre de 2026 |
| Total de tareas | 25 |
| Estimación por tarea | 20–30 minutos |
| Dependencias nuevas | Ninguna |

Las tareas van en orden de dependencia: cada una se apoya en las anteriores. Cada tarea indica los RF que cubre y una línea **Hecho cuando:** verificable.

## Fase 1 — Lógica pura (`js/logica.js`)

- [x] **T1. Crear `js/logica.js` con la base y la normalización de texto**
  - Archivos: `js/logica.js`
  - Depende de: ninguna
  - RF: RF-5, RF-6
  - Implementar la cabecera del archivo, la constante `LIMITE_SUGERENCIAS_HISTORIAL = 8`, `normalizarTexto(texto)` y `coincideTexto(valor, busqueda)`, más la guarda final que exporta con `module.exports` solo en Node.
  - **Hecho cuando:** `node --check js/logica.js` pasa y una prueba rápida en Node confirma que `normalizarTexto('  Película  ')` devuelve `'pelicula'`, que la ñ se conserva y que `coincideTexto('José', 'jose')` es verdadero.

- [x] **T2. Añadir `etiquetaArticulo` y `estadoPrestamo` a la lógica pura**
  - Archivos: `js/logica.js`
  - Depende de: T1
  - RF: RF-4, RF-8
  - Añadir a `js/logica.js` las funciones puras `etiquetaArticulo` y `estadoPrestamo(prestamo, hoy)`, procedentes de `js/app.js` y sin valor por defecto de `hoy`, respetando el mapa de estados del plan; la retirada de los duplicados de `app.js` se hace en T10.
  - **Hecho cuando:** `node --check js/logica.js` pasa y `estadoPrestamo` devuelve `devuelto`, `retrasado` y `en curso` con fechas de prueba fijas, incluido un vencimiento igual a `hoy`.

- [x] **T3. Añadir `hayFiltrosActivos`**
  - Archivos: `js/logica.js`
  - Depende de: T1
  - RF: RF-2, RF-11
  - Implementar `hayFiltrosActivos(filtros)`, que ignora espacios y valores neutros, para decidir si el resumen indica «filtrado» y si el botón «Limpiar filtros» se habilita.
  - **Hecho cuando:** `hayFiltrosActivos({ tipo:'', estado:'', articulo:'   ', persona:'' })` es falso y cualquier campo con valor devuelve verdadero; `node --check js/logica.js` pasa.

- [x] **T4. Añadir `tiposConHistorial` y `articulosConHistorial`**
  - Archivos: `js/logica.js`
  - Depende de: T2, T3
  - RF: RF-3, RF-5
  - Calcular tipos y artículos que aparecen en al menos un préstamo, sin duplicados, ordenados alfabéticamente en español y sin mutar las entradas.
  - **Hecho cuando:** con el catálogo de prueba, `tiposConHistorial` solo devuelve tipos usados y ordenados, y `articulosConHistorial` excluye artículos sin préstamos y ordena por nombre y código.

- [x] **T5. Añadir `personasConHistorial`**
  - Archivos: `js/logica.js`
  - Depende de: T1
  - RF: RF-6
  - Obtener nombres únicos de personas con al menos un préstamo, normalizados para comparar pero conservando el nombre original para mostrar, y ordenados alfabéticamente en español.
  - **Hecho cuando:** dos préstamos de la misma persona producen una sola sugerencia y el resultado está ordenado con `localeCompare('es')`.

- [x] **T6. Añadir `sugerenciasArticulosHistorial`**
  - Archivos: `js/logica.js`
  - Depende de: T4
  - RF: RF-5
  - Filtrar artículos con historial por coincidencia parcial en la etiqueta «código · nombre», respetando el límite recibido y el máximo de 8.
  - **Hecho cuando:** buscar por código, por nombre, por etiqueta completa y con tilde devuelve el artículo esperado, y con más de 8 coincidencias devuelve exactamente 8.

- [x] **T7. Añadir `sugerenciasPersonasHistorial`**
  - Archivos: `js/logica.js`
  - Depende de: T5
  - RF: RF-6
  - Filtrar personas con historial por coincidencia parcial normalizada, sin duplicados y con límite.
  - **Hecho cuando:** buscar `jose` encuentra `José`, buscar un texto sin coincidencias devuelve `[]` y nunca se superan las 8 sugerencias.

- [x] **T8. Añadir `filtrarHistorial`**
  - Archivos: `js/logica.js`
  - Depende de: T2, T3, T6, T7
  - RF: RF-3, RF-4, RF-5, RF-6, RF-7, RF-10
  - Implementar el mapa de predicados combinados con Y lógico según el pseudocódigo del plan: tipo exacto, estado calculado con `hoy`, artículo contra «código · nombre» y persona parcial normalizada.
  - **Hecho cuando:** cada filtro por separado acota el resultado, los cuatro combinados se aplican a la vez, el orden de activación no cambia el resultado y el array original no se modifica.

- [x] **T9. Añadir `ordenarHistorial`**
  - Archivos: `js/logica.js`
  - Depende de: T2
  - RF: RF-8
  - Ordenar una copia por fecha de préstamo descendente, nombre de artículo ascendente, persona ascendente y código como desempate, sin mutar la entrada.
  - **Hecho cuando:** una lista desordenada sale del más reciente al más antiguo y los empates quedan por nombre de artículo y persona; el array de entrada conserva su orden.

- [x] **T10. Retirar de `js/app.js` las funciones movidas y adaptar sus llamadas**
  - Archivos: `js/app.js`
  - Depende de: T2
  - RF: RF-4, RF-8 (sin regresión, RNF-8)
  - Eliminar las definiciones duplicadas de `estadoPrestamo` y `etiquetaArticulo`, y pasar `hoyISO()` de forma explícita en los usos existentes de Préstamos e Historial.
  - **Hecho cuando:** `node --check js/app.js` pasa, cada función está definida una sola vez en el repositorio y la aplicación carga sin errores de consola.

## Fase 2 — Pruebas automáticas

- [x] **T11. Crear `tests/historial.test.js` con fixtures y pruebas de normalización y estado**
  - Archivos: `tests/historial.test.js`
  - Depende de: T1, T2
  - RF: RF-4, RF-5, RF-6, RF-8
  - Crear el archivo con `node:test`, `node:assert/strict`, `require('../js/logica.js')`, fecha fija `HOY = '2026-12-10'` y datos de prueba con tildes, tipos variados y estados distintos.
  - **Hecho cuando:** `node --test tests/historial.test.js` pasa en verde y cubre mayúsculas, tildes, ñ, espacios, texto vacío, `null`, devuelto, retrasado, vence hoy y vence mañana.

- [x] **T12. Añadir pruebas de opciones y sugerencias con historial**
  - Archivos: `tests/historial.test.js`
  - Depende de: T11, T4, T5, T6, T7
  - RF: RF-3, RF-5, RF-6
  - Probar tipos y artículos con historial, personas únicas y ordenadas, búsquedas por código, nombre, etiqueta y tilde, sin coincidencias y límite de 8.
  - **Hecho cuando:** `node --test` pasa con casos que verifican exclusiones de artículos sin préstamos, ausencia de duplicados y máximo de 8 sugerencias.

- [x] **T13. Añadir pruebas de filtros, combinaciones, orden y no mutación**
  - Archivos: `tests/historial.test.js`
  - Depende de: T12, T8, T9
  - RF: RF-2, RF-3, RF-4, RF-5, RF-6, RF-7, RF-8, RF-10, RF-11
  - Probar cada filtro, los cuatro combinados, orden de activación distinto, resultado vacío, texto con solo espacios, orden y conservación de los arrays originales; incluir `hayFiltrosActivos`.
  - **Hecho cuando:** `node --test` pasa en verde y la matriz del plan queda cubierta sin depender del reloj ni del DOM.

## Fase 3 — Estructura y estilos

- [x] **T14. Sustituir el desplegable de Historial por los cuatro filtros en `index.html`**
  - Archivos: `index.html`
  - Depende de: T1
  - RF: RF-1, RF-2, RF-3, RF-4, RF-5, RF-6, RF-11, RF-12
  - Añadir la rejilla con `#historial-tipo`, `#historial-estado`, los buscadores `#historial-articulo` y `#historial-persona` con sus listas `#sugerencias-historial-*`, el botón `#boton-limpiar-historial` y las etiquetas visibles y ARIA del plan; actualizar el texto introductorio.
  - **Hecho cuando:** todos los identificadores del plan aparecen una sola vez, cada campo tiene su `<label for>`, los buscadores son `type="search"` sin `list` y ya no existe el antiguo `<select>` de artículo del Historial.

- [x] **T15. Actualizar la tabla, los estados vacíos, la carga de scripts y la versión**
  - Archivos: `index.html`
  - Depende de: T14
  - RF: RF-8, RF-9, RF-10
  - Añadir la columna «Artículo», los `data-label` de las celdas, los dos mensajes de `#vacio-historial`, cargar `js/logica.js` antes de `js/app.js` y subir todas las referencias a `?v=7`.
  - **Hecho cuando:** la tabla declara las seis columnas de RF-8, el HTML contiene los dos mensajes de vacío y `js/logica.js` se carga antes de `js/app.js` con `?v=7` en CSS y JS.

- [x] **T16. Estilos de filtros, acciones, deshabilitados, artículo y responsive**
  - Archivos: `css/styles.css`
  - Depende de: T14, T15
  - RF: RF-1, RF-2, RF-3, RF-4, RF-5, RF-6, RF-7, RF-8, RF-9, RF-10, RF-11, RF-12
  - Reutilizar `.buscador`, `.campo`, `.boton` y `.codigo`; añadir `.filtros-historial` con cuatro/dos/una columnas, la fila de acciones, los estados `:disabled`, `.celda-articulo` y los ajustes móviles con las variables de tema existentes.
  - **Hecho cuando:** los filtros se ven en cuatro columnas en escritorio y una en móvil, el botón y los campos deshabilitados se distinguen, la tabla no provoca desplazamiento horizontal a 375 px y el tema oscuro no requiere reglas extra.

## Fase 4 — Controlador e interfaz en `js/app.js`

- [x] **T17. Crear el controlador genérico de sugerencias**
  - Archivos: `js/app.js`
  - Depende de: T14
  - RF: RF-5, RF-6, RF-12
  - Implementar el mapa de buscadores y las funciones `registrarBuscador`, `abrirSugerencias`, `cerrarSugerencias`, `moverSugerencias`, `elegirSugerencia`, `manejarTeclasBuscador`, `manejarClicSugerencias` y `evitarPerderFoco`, con ARIA y foco visible.
  - **Hecho cuando:** `node --check js/app.js` pasa, la aplicación carga sin errores y el controlador no se conecta todavía a ningún campo (queda listo para T18 y T19).

- [x] **T18. Migrar el buscador de Préstamos al controlador genérico**
  - Archivos: `js/app.js`
  - Depende de: T17
  - RF: RF-5, RF-12 (sin regresión, RNF-8)
  - Registrar el buscador de Préstamos con sus opciones actuales y máximo 8, conservando el relleno del campo y la ausencia de flecha nativa.
  - **Hecho cuando:** en Préstamos las sugerencias se abren al escribir, se recorren con flechas, se eligen con Enter o clic, se cierran con Escape sin borrar el texto y el formulario sigue funcionando igual que antes.

- [x] **T19. Registrar los buscadores de artículo y persona del Historial**
  - Archivos: `js/app.js`
  - Depende de: T17, T6, T7
  - RF: RF-5, RF-6, RF-12
  - Conectar `#historial-articulo` y `#historial-persona` con `sugerenciasArticulosHistorial` y `sugerenciasPersonasHistorial`, con las acciones de escribir y elegir del plan.
  - **Hecho cuando:** cada buscador muestra hasta 8 sugerencias con el estilo de Préstamos, elegir una rellena el campo, cierra la lista y repinta la tabla, y Escape cierra sin borrar el texto.

- [x] **T20. Implementar opciones de tipo, lectura de filtros y estado del botón**
  - Archivos: `js/app.js`
  - Depende de: T4, T14
  - RF: RF-3, RF-11, RF-13
  - Implementar `rellenarFiltroHistorial`, `leerFiltrosHistorial` y `actualizarBotonLimpiar`, conservando la selección válida y volviendo a «Todos los tipos» si desaparece.
  - **Hecho cuando:** el select de tipo solo lista tipos con historial ordenados, mantiene la selección tras repintar y el botón «Limpiar filtros» está deshabilitado con los cuatro filtros neutros.

- [x] **T21. Implementar `renderizarHistorial` con resumen, tabla y estados vacíos**
  - Archivos: `js/app.js`
  - Depende de: T8, T9, T15, T20
  - RF: RF-1, RF-2, RF-4, RF-7, RF-8, RF-9, RF-10
  - Calcular un único `hoyISO()` por render, filtrar, ordenar y pintar resumen, filas de seis columnas con artículo escapado, tabla y mensajes de «sin historial» y «sin coincidencias».
  - **Hecho cuando:** al abrir Historial se ven todos los préstamos ordenados del más reciente al más antiguo, el resumen usa singular/plural y « · filtrado», y los dos estados vacíos muestran su mensaje correcto.

- [x] **T22. Conectar eventos de filtros y «Limpiar filtros»**
  - Archivos: `js/app.js`
  - Depende de: T19, T21
  - RF: RF-3, RF-4, RF-5, RF-6, RF-7, RF-11
  - Añadir los eventos `change` de tipo y estado, `input` de los dos buscadores y `click` del botón, con `limpiarFiltrosHistorial` para devolver todo a neutro y cerrar las listas.
  - **Hecho cuando:** cada cambio actualiza tabla y resumen al instante, «Limpiar filtros» restablece los cuatro controles y muestra todo el historial, y los filtros se pueden retirar de uno en uno.

- [x] **T23. Reiniciar filtros al cambiar de pestaña y conservar el acceso desde Catálogo**
  - Archivos: `js/app.js`
  - Depende de: T22
  - RF: RF-1, RF-5, RF-13
  - En `mostrarPestana`, limpiar y repintar al entrar en Historial desde otra pestaña; en el botón «Historial» del Catálogo, abrir la pestaña y aplicar después el filtro de artículo con la etiqueta completa.
  - **Hecho cuando:** cambiar de pestaña y volver deja los filtros neutros, recargar también, y el botón «Historial» del Catálogo abre la sección con ese artículo filtrado.

## Fase 5 — Documentación y cierre

- [x] **T24. Actualizar `README.md`, `docs/AGENTS.md` y `docs/MEMORY.md`**
  - Archivos: `README.md`, `docs/AGENTS.md`, `docs/MEMORY.md`
  - Depende de: T23
  - RF: RF-1 a RF-13 (documentación)
  - Describir el Historial con sus cuatro filtros, el botón de limpieza y el reinicio de pestaña; añadir `js/logica.js` y `tests/` a la estructura; documentar `node --test`; registrar las decisiones en MEMORY sin superar ~50 líneas.
  - **Hecho cuando:** la documentación menciona la vista completa inicial, los cuatro filtros, `?v=7` y `node --test`, y `docs/MEMORY.md` sigue dentro del límite acordado.

- [x] **T25. Verificación final y limpieza**
  - Archivos: ninguno (solo verificación)
  - Depende de: T24
  - RF: RF-1 a RF-13
  - Ejecutar las comprobaciones automáticas y la prueba manual completa de la especificación.
  - **Hecho cuando:** `node --check js/logica.js`, `node --check js/storage.js` y `node --check js/app.js` pasan; `node --test` está en verde; la consola del navegador no muestra errores; se comprueban tema claro/oscuro, móvil sin desbordamiento, tildes, sin resultados, sin historial, acceso desde Catálogo y regresiones de Préstamos, Catálogo, Inicio y devoluciones; y se han borrado los datos de prueba de `localStorage`.

## Matriz rápida de cobertura

| RF | Tareas |
| --- | --- |
| RF-1 | T14, T21, T23 |
| RF-2 | T3, T21 |
| RF-3 | T4, T8, T20, T22 |
| RF-4 | T2, T8, T21, T22 |
| RF-5 | T1, T4, T6, T8, T19, T22, T23 |
| RF-6 | T1, T5, T7, T8, T19, T22 |
| RF-7 | T8, T21, T22 |
| RF-8 | T2, T9, T15, T21 |
| RF-9 | T15, T21 |
| RF-10 | T8, T15, T21 |
| RF-11 | T3, T14, T20, T22 |
| RF-12 | T14, T17, T18, T19 |
| RF-13 | T20, T23 |
| Documentación | T24, T25 |
