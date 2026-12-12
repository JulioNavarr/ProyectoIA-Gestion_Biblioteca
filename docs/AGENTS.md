# AGENTS.md

## Estado del repositorio
- Aplicación estática (sin compilación ni dependencias): `index.html`, `css/styles.css`, `js/storage.js`, `js/logica.js`, `js/app.js`, `README.md`, `tests/` y `specs/`.
- Punto de entrada: abrir `index.html` directamente en el navegador; los datos viven en `localStorage`, clave `biblioteca-prestamos`.
- La preferencia de tema solo afecta a la presentación y usa su propia clave de `localStorage`, `biblioteca-tema`. `js/storage.js` se carga en `<head>` para aplicar el tema guardado antes de pintar la página por primera vez.
- `js/logica.js` contiene funciones puras (normalización, estados, filtros y orden del Historial), utilidades de los modales de artículo (`tiposDisponibles`, `etiquetaConfirmacion`, `esNombreVacio`) y la lógica del CSV del catálogo (`ordenarArticulosPorNombre`, `generarCSV`, `analizarCSV`, `validarFilaArticulo`, `planificarImportacion`, `textoResumenImportacion`, `nombreArchivoCatalogo`); se carga antes de `js/app.js`. Su guarda `module.exports` permite probarla con Node sin afectar al navegador.
- `tests/` contiene las pruebas automáticas de la lógica (`tests/historial.test.js`, `tests/accionesArticulo.test.js` y `tests/importarExportar.test.js`); no hay npm ni dependencias externas.
- Comprobación de sintaxis opcional si hay Node: `node --check js/storage.js`, `node --check js/logica.js` y `node --check js/app.js`.
- Documentación: `docs/AGENTS.md`, `docs/MEMORY.md`, `docs/constitution.md` (6 principios innegociables).

## Restricciones del proyecto (respetar al implementar)
- Crear un gestor estático de préstamos para la biblioteca de un instituto usando solo HTML, CSS y JavaScript puros.
- La aplicación debe funcionar abriendo `index.html` directamente en un navegador; sin servidor, compilación, instalaciones ni base de datos.
- Guardar todos los datos en el `localStorage` del navegador.
- Mantener la interfaz adaptable y usable en móvil.
- Alcance obligatorio: altas, bajas, cambios y consultas del catálogo de material (código, nombre, tipo, estado); listado con búsqueda por nombre y filtro por tipo; registro de préstamos (artículo, persona, fecha prevista); devolución que marca el artículo como disponible; e historial sencillo de préstamos por artículo.

## Mantenimiento
- Si se añaden archivos fuente o herramientas, actualizar este archivo con los comandos, puntos de entrada y estructura no evidente ya verificados. Eliminar las afirmaciones obsoletas.
- `index.html` carga CSS y JS con `?v=11`. Subir ese número después de editar esos archivos para que el navegador no reutilice copias en caché.

## Idioma
- Todo el contenido de los archivos `.md` y cualquier texto nuevo (documentación, comentarios, mensajes) debe estar en español. No se traducen nombres de archivo, comandos, APIs ni términos propios del código.

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## Comandos

- Tests de la lógica: `node --test`
- Sintaxis: `node --check js/storage.js`, `node --check js/logica.js` y `node --check js/app.js`

### refactoriza
Cuando el usuario escriba exactamente "refactoriza" (o "refactoriza todo"), realiza una refactorización completa del proyecto con estos pasos, en este orden:

1. **Análisis completo**:
   - Lee todos los archivos del proyecto: `index.html`, `css/styles.css`, `js/storage.js`, `js/logica.js`, `js/app.js`.
   - Busca: código muerto (funciones/variables no usadas), inconsistencias de estilo/nomenclatura, duplicación de lógica, código comentado obsoleto, malas prácticas y posibles errores evidentes.

2. **Plan de cambios**:
   - Antes de modificar nada, resume brevemente los problemas encontrados y los cambios que vas a hacer.

3. **Aplicar cambios**:
   - Refactoriza de forma segura, manteniendo el comportamiento exacto.
   - Prioriza: legibilidad, consistencia, eliminación de código muerto y simplificación.
   - No cambies la funcionalidad visible ni añadas funciones nuevas.
   - Respeta las restricciones del proyecto (solo HTML/CSS/JS puro, localStorage, sin dependencias).

4. **Informe de cambios**:
   - Al final, lista claramente:
     - Archivos modificados
     - Qué se eliminó / cambió / mejoró en cada uno
     - Motivo de cada cambio importante

5. **Verificación**:
   - Ejecuta las comprobaciones disponibles: `node --test` y `node --check js/storage.js`, `node --check js/logica.js` y `node --check js/app.js`.
   - Si no hay errores de sintaxis, confirma que el proyecto sigue funcionando correctamente.
   - Recuerda al usuario que debe probar manualmente en el navegador (abrir `index.html`) las funcionalidades principales: catálogo, préstamos y devoluciones.
   - Si tocaste CSS o JS, avisa que debe subir el `?v=` (actualmente `?v=11`) en `index.html`.

## Reglas
- Lee `docs/constitution.md` y la spec activa (`specs/NNN-*/`) antes de tocar código.