# AGENTS.md

## Repository state
- Static app (no build step, no dependencies): `index.html`, `css/styles.css`, `js/storage.js`, `js/app.js`, `README.md`.
- Entry point: open `index.html` directly in a browser; data lives in `localStorage` key `biblioteca-prestamos`.
- Theme preference is presentation-only and uses its own `localStorage` key `biblioteca-tema`. `js/storage.js` loads in `<head>` so the saved theme is applied before the first paint.
- No npm/bundler/server/test tooling. Optional syntax check if Node is available: `node --check js/storage.js` and `node --check js/app.js`.
- Docs: `docs/AGENTS.md`, `docs/MEMORY.md`.

## Project constraints (honor when implementing)
- Build a static library loan manager for a school library using only plain HTML, CSS, and JavaScript.
- The app must run by opening `index.html` directly in a browser; no server, build step, installs, or database.
- Persist all data in browser `localStorage`.
- Keep the UI responsive and usable on mobile.
- Required scope: material catalog CRUD (code, name, type, status), listing with name search and type filter, loan registration (item, borrower, due date), return flow that marks items available, and a simple per-item loan history.

## Maintenance
- If source files or tooling are added, update this file with verified commands, entrypoints, and any non-obvious structure. Remove stale statements.
- `index.html` loads CSS and JS with `?v=3`. Bump that number after editing those files so browsers do not reuse cached copies.

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## Comandos cortos

### refactoriza
Cuando el usuario escriba exactamente "refactoriza" (o "refactoriza todo"), realiza una refactorización completa del proyecto con estos pasos, en este orden:

1. **Análisis completo**:
   - Lee todos los archivos del proyecto: `index.html`, `css/styles.css`, `js/storage.js`, `js/app.js`.
   - Busca: código muerto (funciones/variables no usadas), inconsistencias de estilo/nomenclatura, duplicación de lógica, código comentado obsoleto, malas prácticas y posibles bugs evidentes.

2. **Plan de cambios**:
   - Antes de modificar nada, resume brevemente los problemas encontrados y los cambios que vas a hacer.

3. **Aplicar cambios**:
   - Refactoriza de forma segura, manteniendo el comportamiento exacto.
   - Prioriza: legibilidad, consistencia, eliminación de código muerto y simplificación.
   - No cambies la funcionalidad visible ni añadas features nuevas.
   - Respeta las restricciones del proyecto (solo HTML/CSS/JS puro, localStorage, sin dependencias).

4. **Informe de cambios**:
   - Al final, lista claramente:
     - Archivos modificados
     - Qué se eliminó / cambió / mejoró en cada uno
     - Motivo de cada cambio importante

5. **Verificación**:
   - Ejecuta los checks disponibles: `node --check js/storage.js` y `node --check js/app.js`.
   - Si no hay errores de sintaxis, confirma que el proyecto sigue funcionando correctamente.
   - Recuerda al usuario que debe probar manualmente en el navegador (abrir `index.html`) las funcionalidades principales: catálogo, préstamos y devoluciones.
   - Si tocaste CSS o JS, avisa que debe subirse el `?v=` en `index.html`.
