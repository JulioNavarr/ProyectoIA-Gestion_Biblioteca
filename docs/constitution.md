# Constitución del proyecto

1. **Tecnología mínima.** Solo HTML, CSS y JavaScript clásico; la aplicación funciona abriendo `index.html`. Sin dependencias, compilación, servidor ni base de datos.
2. **La especificación manda.** Toda función visible está en `README.md` y toda regla de mantenimiento en `AGENTS.md`; si cambia el comportamiento, documentación y código cambian en el mismo cambio.
3. **Lógica e interfaz separadas.** `storage.js` solo carga y guarda; los cálculos (fechas, estados, filtros) no tocan el DOM; solo las funciones `renderizar*` y los eventos escriben en la página.
4. **Pruebas sin dependencias.** Cada cambio cierra con `node --check js/*.js` (si hay Node) y una prueba manual en el navegador de catálogo, préstamo y devolución, anotando qué se probó. No se añaden herramientas de prueba externas.
5. **Datos a salvo.** Nada sale del navegador (`localStorage`); todo texto del usuario se escapa antes de `innerHTML`; se confirma antes de borrar; no se piden ni guardan datos personales innecesarios.
6. **Todo en español.** Documentación, identificadores, comentarios, interfaz y mensajes en español; solo quedan en inglés las palabras propias de HTML, CSS y JavaScript.
