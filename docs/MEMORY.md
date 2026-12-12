# MEMORY.md — Gestor de Biblioteca
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- Aplicación completa y probada: 4 pestañas (Inicio, Catálogo, Préstamos, Historial).
- Catálogo con alta, edición y borrado; búsqueda por nombre o código y filtro por tipo. Edición por modal con código de solo lectura; borrado con confirmación (elimina también los préstamos); acción «Historial» con la etiqueta «código · nombre» y mensaje «Este artículo no tiene registros en el historial».
- Catálogo con «Exportar CSV» (todo el catálogo en `catalogo-AAAA-MM-DD.csv`) e «Importar CSV» (añade artículos válidos, omite duplicados, informa de los rechazados y pide confirmación con un resumen).
- Préstamos con fecha prevista, buscador de artículo con sugerencias y devolución desde la tabla.
- Historial con todos los préstamos y cuatro filtros combinables: tipo, estado, artículo y persona (buscadores con sugerencias). «Limpiar filtros» se deshabilita sin filtros; se reinician al cambiar de pestaña o recargar.
- Inicio muestra totales, retrasados y los que vencen pronto (hoy o próximos 3 días), con «hoy», «mañana» o «en N días».
- Archivos: `index.html`, `css/styles.css`, `js/storage.js`, `js/logica.js`, `js/app.js`, `tests/` y `specs/`. Datos en `localStorage`, clave `biblioteca-prestamos`; tema en `biblioteca-tema`.
- Revisado en navegador y en vista móvil (390 px), sin errores de consola. Batería automática: `node --test` (94 pruebas).
- Especificación 001 (filtros del Historial) cerrada en v1.1; especificación 002 (acciones de artículo) implementada el 10/12/2026; especificación 003 (CSV) cerrada el 12/12/2026. Diseño de «ficha de biblioteca» pulido el 10/12/2026 (`?v=11`).

## Decisiones (y por qué)
- Constitución en `docs/constitution.md`: 6 principios innegociables sobre tecnología mínima, especificación, separación lógica/interfaz, pruebas sin dependencias, datos y español.
- Sin servidor ni dependencias: basta con abrir `index.html` con doble clic. JavaScript clásico, sin `type="module"`, porque algunos navegadores bloquean los módulos desde el disco.
- El estado del artículo se sincroniza con los préstamos activos; no se edita a mano para no desincronizar catálogo e historial. Borrar un artículo borra también sus préstamos, con confirmación.
- Inicio es la cuarta pestaña para no duplicar el listado del catálogo. En móvil, las filas de tabla se convierten en tarjetas con CSS (`data-label`).
- Fechas guardadas como `AAAA-MM-DD`; el tema se aplica con `data-tema` en `<html>` y variables CSS. `storage.js` va en `<head>` para evitar el destello claro.
- «Vence pronto» se calcula con `diasEntre(hoyISO(), fechaPrevista)` entre 0 y 3, excluyendo devueltos y fechas pasadas.
- La lógica del Historial y del CSV vive en `js/logica.js` como funciones puras y se prueba con `node --test`; `app.js` solo lee archivos, pinta y conecta eventos.
- La normalización ignora mayúsculas, tildes de vocales y espacios sobrantes, pero conserva la `ñ`. Los préstamos de artículos borrados siguen visibles como «Artículo borrado».
- CSV acordado: UTF-8 con BOM, separador `;`, cabecera `Código;Nombre;Tipo`, CRLF, sin columna estado, reimportable. Exporta todo el catálogo (ignora filtros) y con el catálogo vacío solo la cabecera. Tabla y CSV comparten `ordenarArticulosPorNombre` para que el archivo siga el orden visible.
- La importación solo añade: no modifica artículos ni préstamos existentes. Valida antes de comprobar duplicados; omite códigos existentes o repetidos (sin distinguir mayúsculas) y conserva la primera aparición válida.
- El guardado de la importación es atómico: `guardarDatos(candidatos)` antes de asignar `datos`; si falla, no cambia nada y muestra el error en el modal.
- La lectura usa `arrayBuffer` + `TextDecoder('utf-8', { fatal: true })`; así se rechaza una codificación distinta de UTF-8. La descarga usa `Blob` y un enlace temporal con `URL.revokeObjectURL`.
- Las fórmulas de hoja de cálculo se evitan anteponiendo un apóstrofo a los valores que empiezan por `=`, `+`, `-` o `@`, y se retira al importar. El nombre del archivo usa la fecha local.
- La regla del anti-caché (`?v=11` en `index.html`) está en `AGENTS.md`: hay que subir la versión al editar CSS o JS.

## Aprendizajes y errores a evitar
- Mostrar el mensaje de éxito **después** de limpiar el formulario; si se hace antes, `reset()` deja el mensaje vacío.
- Usar `textContent`/`escapar()` antes de meter datos del usuario en `innerHTML`.
- Evitar `new Date('AAAA-MM-DD')` para mostrar fechas: usar `split('-')` para no sufrir cambios de zona horaria. El `min` de un `input type="date"` bloquea el envío antes de la validación propia.
- `crypto.randomUUID()` puede no estar disponible en `file://`; se genera un id con `Date.now()` y `Math.random()`.
- No forzar `width: 1%` en la columna de acciones: los botones se apilan; dejar el ancho natural.
- Al analizar CSV, recorrer carácter a carácter: dividir por líneas rompe los campos entrecomillados con saltos de línea. El BOM se elimina antes de comparar la cabecera.
- Una fila rechazada no reserva su código: la validación va antes que la comprobación de duplicados.

## Verificación
- En navegador: los cuatro filtros del Historial filtran solos y combinados; «Limpiar filtros» restaura todo; el acceso «Historial» del Catálogo aplica la etiqueta completa y su mensaje si no hay registros.
- CSV verificado de extremo a extremo: exportación con BOM, cabecera, `;`, CRLF y todo el catálogo; importación mixta (2 importados, 2 omitidos, 1 rechazado); cancelar y cerrar sin cambios; error de guardado forzado sin modificar datos; filtros limpiados y foco devuelto; persistencia en `localStorage`; sin errores nuevos de consola.
- Funciones puras cubiertas con `node --test`: 94 pruebas en verde (Historial, acciones de artículo, generación, análisis, ida y vuelta, validación, duplicados, contadores, resumen y orden por nombre).
- En 390 px no hay desbordamiento; la tabla del Historial se ve como tarjetas. Los datos de prueba se borraron; `localStorage` quedó con listas vacías. Si el usuario sigue sin verlo, recargar con Ctrl+F5.
