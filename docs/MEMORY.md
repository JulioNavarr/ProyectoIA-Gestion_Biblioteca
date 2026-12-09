# MEMORY.md — Gestor de Biblioteca
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual
- v1 completa y probada: 4 pestañas (Inicio, Catálogo, Préstamos, Historial).
- Catálogo con alta, edición y borrado; búsqueda por nombre o código y filtro por tipo.
- Préstamos con fecha prevista, devolución desde la tabla e historial por artículo.
- Inicio muestra totales, los préstamos retrasados y los que vencen pronto (hoy o en los próximos 3 días), con texto «hoy», «mañana» o «en N días».
- La tabla de préstamos activos etiqueta «Vence pronto» los préstamos que cumplen esa condición; los retrasados siguen con «Retrasado» y no se mezclan.
- Archivos: `index.html`, `css/styles.css`, `js/storage.js` y `js/app.js`. Datos en `localStorage` con la clave `biblioteca-prestamos`. Se eliminó `prueba-vencen.html` (copia de prueba con anti-caché); la única entrada es `index.html`.
- Tema claro/oscuro con botón en la cabecera; la preferencia se guarda aparte, en `biblioteca-tema`.
- Revisado en navegador y en vista móvil (390 px), sin errores de consola.
- Código refactorizado el 22/11/2026 (comentarios cortos y duplicados eliminados) sin cambiar el comportamiento.

## Decisiones (y por qué)
- Sin backend ni dependencias: basta con abrir `index.html` con doble clic.
- Scripts clásicos, sin `type="module"`: algunos navegadores bloquean los módulos al abrir archivos desde el disco.
- El estado del artículo se sincroniza con los préstamos activos (`sincronizarEstados`), no se edita a mano: así catálogo e historial no se desincronizan.
- Borrar un artículo borra también sus préstamos; se avisa con `confirm()` antes de hacerlo.
- Inicio es la cuarta pestaña para no duplicar el listado del catálogo.
- En móvil, las filas de la tabla se convierten en tarjetas con CSS (`data-label` en cada celda).
- Fechas guardadas como `AAAA-MM-DD` (las mismas de `input type="date"`).
- El tema se aplica con `data-tema` en `<html>` y variables CSS. `storage.js` va en `<head>` para evitar el destello del tema claro, y la preferencia usa una clave distinta de los datos.
- «Vence pronto» se calcula con `diasEntre(hoyISO(), fechaPrevista)` entre 0 y 3, excluyendo devueltos y fechas pasadas: así no solapa con retrasados y desaparece al devolver.
- Un único mapa `ESTADOS` sustituye los dos mapas paralelos; los helpers de préstamos, selects y avisos quitan código repetido sin cambiar el HTML generado.
- La regla del anti-caché (`?v=3` en `index.html`) está en `AGENTS.md`: hay que subir la versión al editar CSS o JS.

## Aprendizajes y errores a evitar
- Mostrar el mensaje de éxito **después** de limpiar el formulario; si se hace antes, `reset()` deja el mensaje vacío.
- Usar `textContent`/`escapar()` antes de meter datos del usuario en `innerHTML`.
- Evitar `new Date('AAAA-MM-DD')` para mostrar fechas: usar `split('-')` para no sufrir cambios de zona horaria.
- `crypto.randomUUID()` puede no estar disponible en `file://`; se genera un id con `Date.now()` y `Math.random()`.
- El `min` de un `input type="date"` hace que el navegador bloquee el envío antes de ejecutar la validación propia.
- No forzar `width: 1%` en la columna de acciones: los botones se apilan; dejar el ancho natural.
- Con la ventana del navegador oculta, `getComputedStyle` dentro de un iframe puede devolver colores antiguos; comprobar el contraste con los valores del CSS o tras una recarga visible.

## Verificación del aviso
- Comprobado en navegador con datos de prueba: hoy, mañana y 3 días aparecen en «Vencen pronto» con «hoy», «mañana» y «en 3 días»; 4 días queda como «En curso»; el retrasado solo figura en retrasados.
- Al devolver un artículo desaparece del aviso y se guarda `fechaDevolucion`. Sin errores de consola; en 390 px no hay desbordamiento horizontal y la lista envuelve líneas.
- Alta de un préstamo para mañana hecha desde el formulario de `index.html`: aparece en «Vencen pronto» y con la etiqueta «Vence pronto» sin recargar.
- Tras el refactor se repitieron esas comprobaciones y además alta, edición, borrado, devolución, historial, búsqueda, filtro, ejemplos, tema y fecha inicial del formulario: todo igual, sin errores de consola.
- En 390 px sigue sin haber desbordamiento; los textos compartidos calculan 13,12 px y el mismo color, y la cabecera mantiene `flex-wrap: nowrap`.
- Los datos de prueba se borraron al terminar; `localStorage` quedó con listas vacías. Si el usuario sigue sin verlo, recargar con Ctrl+F5 para descartar caché antigua.

