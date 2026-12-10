# MEMORY.md — Gestor de Biblioteca
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Aplicación completa y probada: 4 pestañas (Inicio, Catálogo, Préstamos, Historial).
- Catálogo con alta, edición y borrado; búsqueda por nombre o código y filtro por tipo.
- Acciones de artículo en el Catálogo: edición por modal (código de solo lectura), borrado con modal de confirmación (elimina también los préstamos) y acción «Historial» desde el Catálogo (buscador con la etiqueta completa «código · nombre»; mensaje «Este artículo no tiene registros en el historial» si el artículo no tiene registros).
- Préstamos con fecha prevista, buscador de artículo con sugerencias y devolución desde la tabla.
- Historial con todos los préstamos y cuatro filtros combinables: tipo, estado, artículo y persona (buscadores con sugerencias propios). «Limpiar filtros» se deshabilita sin filtros y los filtros se reinician al cambiar de pestaña o recargar.
- Inicio muestra totales, retrasados y los que vencen pronto (hoy o próximos 3 días), con «hoy», «mañana» o «en N días».
- Archivos: `index.html`, `css/styles.css`, `js/storage.js`, `js/logica.js`, `js/app.js`, `tests/` y `specs/`. Datos en `localStorage`, clave `biblioteca-prestamos`; preferencia de tema en `biblioteca-tema`.
- Revisado en navegador y en vista móvil (390 px), sin errores de consola. Batería automática: `node --test` (35 pruebas).
- Código refactorizado el 22/11/2026; especificación 001 (filtros del Historial) cerrada en v1.1. Especificación 002 (acciones de artículo) implementada el 10/12/2026. Mejora de diseño completada el 10/12/2026 (`?v=10`): identidad de «ficha de biblioteca» (papel, tinta verde y latón) revisada y pulida en el navegador.

## Decisiones (y por qué)
- Constitución en `docs/constitution.md`: 6 principios innegociables sobre tecnología mínima, especificación, separación lógica/interfaz, pruebas sin dependencias, datos y español.
- Sin servidor ni dependencias: basta con abrir `index.html` con doble clic.
- JavaScript clásico, sin `type="module"`: algunos navegadores bloquean los módulos al abrir archivos desde el disco.
- El estado del artículo se sincroniza con los préstamos activos (`sincronizarEstados`), no se edita a mano: así catálogo e historial no se desincronizan.
- Borrar un artículo borra también sus préstamos; se pide confirmación en un modal con el texto «Se va a eliminar el artículo "código - nombre". ¿Estás seguro?».
- Inicio es la cuarta pestaña para no duplicar el listado del catálogo.
- En móvil, las filas de la tabla se convierten en tarjetas con CSS (`data-label` en cada celda).
- Fechas guardadas como `AAAA-MM-DD` (las mismas de `input type="date"`).
- El tema se aplica con `data-tema` en `<html>` y variables CSS. `storage.js` va en `<head>` para evitar el destello del tema claro, y la preferencia usa una clave distinta de los datos.
- «Vence pronto» se calcula con `diasEntre(hoyISO(), fechaPrevista)` entre 0 y 3, excluyendo devueltos y fechas pasadas: así no solapa con retrasados y desaparece al devolver.
- Un único mapa `ESTADOS` sustituye los dos mapas paralelos; las funciones auxiliares de préstamos, menús desplegables y avisos quitan código repetido sin cambiar el HTML generado.
- El artículo del préstamo se elige con una lista de sugerencias propia, no con un select ni un `datalist`: se filtra al escribir, se navega con flechas y Enter, y acepta etiqueta completa, código o nombre único; si el nombre se repite, pide el código.
- `renderizarInicio` fija `hoy` al filtrar los avisos: pasar `estaPorVencer` directo a `filter` le enviaba el índice y fallaba con 2 o más préstamos activos.
- La lógica del Historial vive en `js/logica.js` como funciones puras (normalizar, filtrar, ordenar, sugerencias) y se prueba con `node --test`; `app.js` solo pinta y conecta eventos.
- La normalización ignora mayúsculas, tildes de vocales y espacios sobrantes, pero conserva la `ñ` como letra distinta. «En curso» incluye los préstamos que vencen hoy.
- Los préstamos de artículos borrados siguen visibles como «Artículo borrado» y no se pueden filtrar por tipo ni por artículo.
- La regla del anti-caché (`?v=10` en `index.html`) está en `AGENTS.md`: hay que subir la versión al editar CSS o JS.
- La cabecera es fija solo en escritorio (≥641 px) y el lateral se pega justo debajo de ella; en móvil la cabecera ocupa dos filas y no debe fijarse. La tabla de Préstamos cabe junto al formulario (columna de 300 px) con las fechas enteras y el formulario se apila por debajo de 1150 px; el aviso flotante en móvil queda sobre la navegación inferior respetando `env(safe-area-inset-bottom)`.

## Aprendizajes y errores a evitar
- Mostrar el mensaje de éxito **después** de limpiar el formulario; si se hace antes, `reset()` deja el mensaje vacío.
- Usar `textContent`/`escapar()` antes de meter datos del usuario en `innerHTML`.
- Evitar `new Date('AAAA-MM-DD')` para mostrar fechas: usar `split('-')` para no sufrir cambios de zona horaria.
- `crypto.randomUUID()` puede no estar disponible en `file://`; se genera un id con `Date.now()` y `Math.random()`.
- El `min` de un `input type="date"` hace que el navegador bloquee el envío antes de ejecutar la validación propia.
- No forzar `width: 1%` en la columna de acciones: los botones se apilan; dejar el ancho natural.
- Con la ventana del navegador oculta, `getComputedStyle` dentro de un iframe puede devolver colores antiguos; comprobar el contraste con los valores del CSS o tras una recarga visible.

## Verificación
- En navegador: los cuatro filtros del Historial filtran solos y combinados; el resumen indica «filtrado»; «Limpiar filtros» restaura todo y se deshabilita; al cambiar de pestaña los filtros se reinician; el acceso «Historial» del Catálogo lleva a la pestaña con el buscador de artículo con la etiqueta completa del artículo y el mensaje «Este artículo no tiene registros en el historial» si el artículo no tiene registros.
- Función pura cubierta con `node --test`: 35 pruebas en verde (normalización, estados, opciones, sugerencias, filtrado combinado, orden y utilidades de los modales de artículo). En navegador a 1296 px: la tabla de Préstamos tiene `scrollWidth` = `clientWidth` con las fechas enteras, al hacer scroll la cabecera fija deja el lateral en 78 px y el flujo alta → préstamo → devolución se probó sin errores de consola (los datos de prueba se borraron al terminar).
- En 390 px no hay desbordamiento; la tabla del Historial se ve como tarjetas. Sin errores de consola.
- Los datos de prueba se borraron al terminar; `localStorage` quedó con listas vacías. Si el usuario sigue sin verlo, recargar con Ctrl+F5 para descartar caché antigua.

