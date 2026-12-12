# Especificación 003 — Importar y exportar el catálogo en CSV

| Campo | Valor |
| --- | --- |
| Identificador | 003-importarExportarCSV |
| Versión | 1.1 |
| Fecha | 11 de diciembre de 2026 |
| Estado | aprobada e implementada |

## 1. Contexto y objetivo

Hoy el catálogo de artículos solo se puede construir y mantener artículo a artículo desde la interfaz. Cargar un catálogo inicial, trasladar el material de un curso a otro o guardar una copia de seguridad obliga a teclear cada código, nombre y tipo, con el riesgo de errores y la pérdida de tiempo que eso supone. Tampoco existe una forma sencilla de llevarse el catálogo a una hoja de cálculo para revisarlo o compartirlo.

El objetivo es:

- Permitir **descargar** todo el catálogo de artículos en un archivo CSV, legible en una hoja de cálculo y reimportable.
- Permitir **cargar** artículos en el catálogo desde un archivo CSV, añadiéndolos a los existentes sin tocar los ya registrados.
- Evitar duplicados, rechazar filas inválidas y mostrar un resumen claro antes y después de aplicar la importación.

El resultado esperado es que cualquier persona que gestione la biblioteca pueda guardar una copia del catálogo, restaurarlo en otro navegador o equipo, y dar de alta muchos artículos de una vez con control de duplicados y errores.

## 2. Usuarios

- **Bibliotecario/a:** necesita cargar de una vez el material de un curso o de una donación, y guardar una copia del catálogo antes de hacer cambios importantes.
- **Persona responsable de la biblioteca:** revisa el catálogo en una hoja de cálculo, comparte la lista con otras personas y restaura el catálogo en otro equipo.

Ambos perfiles usan la misma interfaz y no requieren conocimientos técnicos.

## 3. Historias de usuario

- **HU-1 — Guardar una copia del catálogo.** Como bibliotecario/a, quiero descargar todo el catálogo en un archivo CSV, para conservar una copia de seguridad y poder abrirlo en una hoja de cálculo.
- **HU-2 — Cargar muchos artículos de una vez.** Como bibliotecario/a, quiero subir un archivo CSV con artículos, para darlos de alta sin teclearlos uno a uno.
- **HU-3 — No duplicar ni pisar artículos.** Como bibliotecario/a, quiero que la importación no repita códigos ni modifique los artículos que ya existen, para no deshacer el trabajo previo.
- **HU-4 — Saber qué va a pasar antes de importar.** Como bibliotecario/a, quiero ver un resumen de cuántos artículos se van a añadir, cuántos se omiten por duplicado y cuántos se rechazan, para decidir si confirmo la importación.
- **HU-5 — Conocer el resultado.** Como bibliotecario/a, quiero ver al terminar cuántos artículos se han importado, cuántos se han omitido y cuántos se han rechazado, para corregir el archivo si hace falta.
- **HU-6 — Restaurar el catálogo en otro equipo.** Como persona responsable, quiero importar un catálogo completo en un navegador vacío, para recuperar el material sin volver a introducirlo.
- **HU-7 — Exportar aunque el catálogo esté vacío.** Como bibliotecario/a, quiero poder descargar el archivo aunque no haya artículos, para tener la plantilla con la cabecera.

## 4. Requisitos funcionales

### RF-1 — Acciones de exportar e importar en el Catálogo

**Criterios de aceptación:**

- *Ubicuo:* La sección Catálogo ofrece una acción «Exportar» y otra «Importar».
- *Ubicuo:* Ambas acciones están siempre visibles y habilitadas, tanto con el catálogo lleno como vacío y con independencia de la búsqueda o del filtro por tipo activos.

### RF-2 — Exportar todo el catálogo

**Criterios de aceptación:**

- *Evento:* Al pulsar «Exportar», el sistema descarga un archivo CSV con todos los artículos del catálogo.
- *Ubicuo:* La exportación incluye siempre el catálogo completo, con independencia de la búsqueda y del filtro por tipo que estén activos en ese momento.
- *Ubicuo:* El archivo se nombra `catalogo-AAAA-MM-DD.csv`, usando la fecha local del dispositivo en formato AAAA-MM-DD, no la fecha UTC.
- *Ubicuo:* La exportación no modifica ningún artículo, préstamo ni preferencia de la aplicación.

### RF-3 — Formato del archivo exportado

**Criterios de aceptación:**

- *Ubicuo:* La primera línea del archivo es la cabecera exacta `Código;Nombre;Tipo`.
- *Ubicuo:* Los campos se separan con punto y coma (`;`).
- *Ubicuo:* El archivo se guarda en UTF-8 con BOM.
- *Ubicuo:* Cada artículo ocupa una fila con su código, su nombre y su tipo, en ese orden, y las filas siguen el mismo orden en que los artículos aparecen en el catálogo.
- *Ubicuo:* Cada línea termina en CRLF (`\r\n`), incluida la última del archivo.
- *Ubicuo:* El archivo no incluye ninguna columna de estado, porque el estado de cada artículo se deriva de sus préstamos.
- *Ubicuo:* Cuando el código o el nombre contengan punto y coma, comillas dobles, retorno de carro o salto de línea, el sistema encierra el valor entre comillas dobles y duplica las comillas dobles internas, de modo que la estructura del archivo se mantenga. La misma regla se aplica al tipo.
- *Ubicuo:* Cuando el código o el nombre empiecen por `=`, `+`, `-` o `@`, el sistema antepone un apóstrofo (`'`) al valor exportado para que una hoja de cálculo no lo interprete como fórmula. La importación retira ese apóstrofo conforme a RF-6, de modo que el valor lógico se conserva.
- *Ubicuo:* El archivo exportado puede reimportarse tal cual, sin edición manual previa, y reproduce los mismos códigos, nombres y tipos.

### RF-4 — Exportar un catálogo vacío

**Criterios de aceptación:**

- *No deseado:* Si el catálogo está vacío y se pulsa «Exportar», el sistema descarga un archivo que contiene solo la cabecera y no muestra ningún error.

### RF-5 — Iniciar la importación y elegir el archivo

**Criterios de aceptación:**

- *Ubicuo:* La importación parte de un archivo CSV que el usuario elige desde su dispositivo.
- *Evento:* Al elegir un archivo, el sistema lo lee y muestra el resumen previo descrito en RF-10 sin aplicar todavía ningún cambio.
- *Evento:* Si el usuario cancela el diálogo de selección de archivo, el sistema no muestra resumen ni modifica ningún dato.
- *Evento:* Si el usuario elige otro archivo antes de confirmar, el resumen previo anterior se descarta y se sustituye por el del nuevo archivo; no se acumulan resultados.
- *Ubicuo:* Mientras el usuario no confirme, el catálogo y los préstamos permanecen intactos.

### RF-6 — Reconocimiento del archivo que se importa

**Criterios de aceptación:**

- *Ubicuo:* El sistema decide si el archivo es válido por su contenido, no por su extensión ni por el tipo declarado por el dispositivo; un archivo con contenido correcto se acepta aunque no termine en `.csv`, y uno con contenido incorrecto se rechaza aunque sí termine en `.csv`.
- *Ubicuo:* El sistema interpreta el contenido como UTF-8, con BOM opcional; si hay BOM al principio, lo ignora. No admite otras codificaciones.
- *Ubicuo:* El sistema acepta finales de línea CRLF, LF y CR.
- *Ubicuo:* La cabecera es la primera línea no vacía del archivo. Antes de compararla, el sistema elimina el BOM y recorta los espacios sobrantes al principio y al final de cada celda.
- *Ubicuo:* Tras ese recorte, la cabecera debe tener exactamente tres celdas con los valores `Código`, `Nombre` y `Tipo`, en ese orden, respetando mayúsculas y tildes.
- *Ubicuo:* El orden de las columnas es fijo. Una cabecera con otro orden, con más o menos de tres columnas o con otros nombres se considera formato no reconocido.
- *Ubicuo:* Las líneas en blanco o con solo espacios, en cualquier posición, y las repeticiones exactas de la cabecera después de la primera se ignoran y no cuentan como filas.
- *Ubicuo:* El sistema interpreta el entrecomillado del archivo: un campo entre comillas dobles puede contener el separador, comillas dobles duplicadas o saltos de línea, y la fila se cuenta como una sola.
- *Ubicuo:* Al leer un valor, el sistema retira un único apóstrofo inicial cuando va seguido de `=`, `+`, `-` o `@`, para deshacer la protección de RF-3.
- *No deseado:* Si el archivo está vacío, no se puede leer, no es UTF-8 válido, no tiene cabecera o el entrecomillado no se puede interpretar, el sistema lo trata como formato no reconocido conforme a RF-13.
- *No deseado:* Si una fila de datos no tiene exactamente tres campos, el sistema la rechaza conforme a RF-9; no se considera un error de formato del archivo.

### RF-7 — Añadir sin modificar lo existente

**Criterios de aceptación:**

- *Ubicuo:* Los artículos válidos del archivo se añaden a los que ya existen; la importación no modifica ni borra ningún artículo existente.
- *Ubicuo:* Los artículos existentes conservan su código, su nombre, su tipo, su estado y todos sus préstamos.
- *Ubicuo:* La importación no crea, modifica ni elimina préstamos.
- *Ubicuo:* Cada artículo importado guarda el código y el nombre ya recortados y el tipo ya recortado, queda disponible y no genera historial.
- *Evento:* Si el catálogo está vacío, el sistema carga todos los artículos válidos del archivo.
- *Evento:* Tras una importación correcta, los artículos importados siguen en el catálogo al recargar la página, igual que los creados a mano.

### RF-8 — Códigos duplicados

**Criterios de aceptación:**

- *Ubicuo:* El sistema valida primero cada fila conforme a RF-9 y solo después comprueba si su código está duplicado.
- *Estado:* Si el código de una fila válida coincide con el de un artículo ya existente, sin distinguir mayúsculas de minúsculas, el sistema omite esa fila y no modifica el artículo existente.
- *Estado:* Si un código se repite entre filas válidas del propio archivo, el sistema conserva la primera aparición y omite las siguientes.
- *Ubicuo:* Una fila rechazada por validación no reserva su código: si más adelante aparece otra fila válida con ese mismo código, esta sí se puede importar.
- *Ubicuo:* Una fila rechazada se cuenta solo como «rechazada», y una fila válida descartada por duplicado se cuenta solo como «omitida por duplicado».
- *Ubicuo:* Las demás filas válidas se importan aunque el archivo contenga duplicados.

### RF-9 — Validación de las filas

**Criterios de aceptación:**

- *Ubicuo:* Cada fila de datos debe tener exactamente tres campos tras interpretar el entrecomillado.
- *Ubicuo:* Antes de validar, el sistema recorta los espacios sobrantes al principio y al final del código, del nombre y del tipo.
- *Ubicuo:* El código, el nombre y el tipo son obligatorios en cada fila; un valor vacío tras el recorte invalida la fila.
- *Ubicuo:* El tipo debe coincidir exactamente, después del recorte, con uno de los seis admitidos: Libro, Revista, DVD, Ordenador, Juego u Otro. No se aceptan otras capitalizaciones, tildes ni variantes.
- *Ubicuo:* El código no puede superar los 20 caracteres y el nombre no puede superar los 80, contados con la misma regla que los campos del formulario de alta, de modo que un emoji cuenta como dos caracteres.
- *No deseado:* Si una fila incumple alguna validación, el sistema la rechaza y no la importa, sin impedir la importación del resto de filas válidas.
- *Ubicuo:* Las filas rechazadas se cuentan como «rechazadas» y no se importan.

### RF-10 — Resumen previo y confirmación

**Criterios de aceptación:**

- *Evento:* Tras reconocer el archivo y antes de aplicar cambios, el sistema muestra un resumen con el número de artículos que se van a importar, el número de filas omitidas por duplicado y el número de filas rechazadas.
- *Ubicuo:* El resumen previo se muestra siempre que el archivo tenga un formato reconocido, incluso si no hay ningún artículo importable.
- *Estado:* Si hay al menos un artículo importable, el resumen previo se presenta junto a una acción de confirmación y otra de cancelación.
- *Estado:* Si no hay ningún artículo importable, el sistema no ofrece la acción de confirmación, solo una acción para cerrar el resumen, e indica que no se añadirá ningún artículo.
- *Evento:* Al cancelar, el sistema descarta la importación y no modifica el catálogo.
- *Ubicuo:* El sistema no añade ningún artículo hasta que el usuario confirma.
- *Ubicuo:* El resumen previo solo muestra los tres contadores, sin enumerar las filas afectadas.

### RF-11 — Resultado tras confirmar, guardado y actualización

**Criterios de aceptación:**

- *Evento:* Al confirmar, el sistema añade de una sola vez todos los artículos válidos y muestra un resumen final con los artículos importados, las filas omitidas por duplicado y las filas rechazadas, con los mismos valores que el resumen previo.
- *Ubicuo:* El guardado de la importación es atómico: o se añaden todos los artículos válidos o no se añade ninguno.
- *No deseado:* Si el guardado falla, por ejemplo por falta de espacio en el almacenamiento del navegador, el sistema no añade ningún artículo, deja el catálogo exactamente como estaba, muestra un mensaje de error y no presenta un resumen de éxito.
- *Evento:* Tras una importación correcta con al menos un artículo, el sistema limpia la búsqueda y el filtro por tipo del Catálogo, igual que hace al añadir un artículo a mano, para que los artículos importados queden visibles.
- *Evento:* Si la importación termina sin artículos importados, el sistema conserva la búsqueda y el filtro por tipo tal como estaban.
- *Evento:* Tras confirmar, la tabla del Catálogo, su contador, las opciones del filtro por tipo y el resumen de Inicio reflejan los nuevos artículos de inmediato, sin recargar la página.
- *Ubicuo:* El resumen final se muestra como mensaje de resultado de la importación.

### RF-12 — Archivo sin artículos importables

**Criterios de aceptación:**

- *No deseado:* Si el archivo contiene solo la cabecera, el sistema muestra un resumen previo con cero artículos importables, cero omitidos y cero rechazados, indica que no hay artículos que importar y no modifica el catálogo.
- *No deseado:* Si todas las filas se rechazan o se omiten por duplicado, el sistema muestra el resumen con sus contadores, indica que no se añadirá ningún artículo y no modifica el catálogo.
- *Ubicuo:* En ambos casos no se ofrece la acción de confirmación y no se muestra un resumen final de éxito.

### RF-13 — Archivo ilegible o con formato no reconocido

**Criterios de aceptación:**

- *No deseado:* Si el archivo está vacío, no se puede leer, no es UTF-8 válido, no presenta la cabecera o el orden de columnas esperados, o su entrecomillado no se puede interpretar, el sistema muestra un mensaje de error en español y no modifica el catálogo.
- *No deseado:* En ese caso el sistema no muestra un resumen previo ni un resumen con valores distintos de cero, y no ofrece confirmar la importación.

## 5. Requisitos no funcionales

- **RNF-1 — Idioma:** todas las etiquetas, acciones, mensajes de error y resúmenes están en español; solo quedan en inglés las palabras propias de HTML, CSS y JavaScript.
- **RNF-2 — Presentación segura:** todo texto procedente del archivo se muestra de forma segura, sin interpretarse como contenido de la página.
- **RNF-3 — Datos en el dispositivo:** el archivo se genera y se guarda en el dispositivo del usuario; ni los datos ni el archivo se envían a servicios externos.
- **RNF-4 — Sin herramientas externas:** la funcionalidad no exige instalar nada ni realizar pasos previos de conversión.
- **RNF-5 — Accesibilidad:** las acciones de exportar, importar, confirmar y cancelar deben poder usarse con teclado, tener etiquetas visibles y anunciar el resumen y el resultado a las tecnologías de apoyo.
- **RNF-6 — Coherencia visual:** las acciones y el resumen se integran con el diseño existente y se ven correctamente en tema claro y oscuro y en pantalla móvil.
- **RNF-7 — Rapidez y tamaño:** no se fija un máximo funcional de filas ni de tamaño de archivo; un archivo de hasta 1.000 filas de datos debe completar la lectura y el resumen sin esperas perceptibles en un equipo habitual, y los archivos mayores se procesan igualmente aunque puedan tardar más.
- **RNF-8 — Sin regresiones:** Catálogo, Préstamos, devoluciones, Historial, Inicio, tema claro/oscuro y navegación siguen funcionando igual.

## 6. Casos límite

- **Catálogo vacío al exportar:** se descarga un archivo con solo la cabecera.
- **Búsqueda o filtro activos al exportar:** el archivo incluye todo el catálogo, no solo lo filtrado.
- **Código o nombre con punto y coma, comillas o saltos de línea:** se entrecomillan y el archivo se puede reimportar.
- **Código o nombre que empieza por `=`, `+`, `-` o `@`:** se exporta con apóstrofo inicial y se reimporta sin él, conservando el valor original.
- **Valor que empieza literalmente por apóstrofo seguido de `=`, `+`, `-` o `@`:** al importar se interpreta como marca de texto y se retira el apóstrofo.
- **Exportación justo después de medianoche:** el nombre del archivo usa la fecha local del dispositivo.
- **Código existente con otras mayúsculas:** por ejemplo, `lib-001` frente a `LIB-001`; la fila se omite y no se modifica el artículo existente.
- **Código repetido dentro del archivo:** se importa la primera aparición válida y se omiten las siguientes.
- **Código que ya existe y además se repite en el archivo:** todas sus filas se omiten.
- **Primera aparición inválida y segunda válida del mismo código:** la primera se rechaza y la segunda se importa, porque una fila rechazada no reserva el código.
- **Tipo no admitido o escrito de otra forma:** por ejemplo, `libro` en minúsculas; la fila se rechaza.
- **Tipo con espacios sobrantes:** se recorta y, si coincide exactamente con uno de los seis, se acepta.
- **Código de 20 caracteres o nombre de 80:** se aceptan; un carácter más se rechaza.
- **Emoji en el nombre:** cuenta como dos caracteres, igual que en el formulario de alta.
- **Líneas en blanco al principio, en medio o al final:** se ignoran y no cuentan.
- **Cabecera repetida:** una línea idéntica a la cabecera después de la primera se ignora y no cuenta.
- **Salto de línea final del archivo:** se ignora como línea vacía.
- **Fila con dos campos o con cuatro o más:** se rechaza.
- **Cabecera con dos o cuatro columnas, o con otro orden:** formato no reconocido.
- **Cabecera con espacios o con BOM:** se recorta y se acepta si queda exactamente `Código;Nombre;Tipo`.
- **Cabecera con minúsculas o sin tildes:** formato no reconocido.
- **Líneas en blanco antes de la cabecera:** la cabecera se busca en la primera línea no vacía y se acepta.
- **Archivo UTF-8 sin BOM:** se acepta.
- **Archivo en otra codificación:** si no es UTF-8 válido, se rechaza como formato no reconocido.
- **Archivo con extensión `.txt` y contenido correcto:** se acepta.
- **Archivo con extensión `.csv` y contenido incorrecto:** se rechaza.
- **Cancelar el diálogo de selección:** no se muestra resumen ni se modifica nada.
- **Elegir otro archivo antes de confirmar:** el nuevo resumen sustituye al anterior.
- **Cancelar el resumen previo:** no se modifica el catálogo.
- **Confirmar con la búsqueda o el filtro por tipo activos:** se limpian ambos y se muestran todos los artículos, incluidos los importados.
- **Importación sin artículos importados:** la búsqueda y el filtro se conservan.
- **Archivo con solo la cabecera:** se informa de que no hay artículos y no se modifica nada.
- **Todas las filas rechazadas o duplicadas:** se informa con el resumen y no se modifica nada.
- **Archivo vacío o con formato no reconocido:** se muestra un error y no se modifica el catálogo.
- **Importar sobre un catálogo vacío:** se cargan todos los artículos válidos del archivo.
- **Nombres con tildes, eñes o emojis:** se conservan y se muestran correctamente.
- **Fallo de guardado por falta de espacio:** no se añade ningún artículo y se informa del error.
- **Importar dos veces el mismo archivo:** la segunda vez todas las filas se omiten por duplicado y el catálogo no cambia.
- **Recargar tras importar:** los artículos importados siguen en el catálogo.
- **Archivo de 1.000 filas:** se lee, se resume y se importa sin esperas perceptibles.

## 7. Fuera de alcance

- Exportar o importar préstamos, historial o cualquier dato distinto del catálogo de artículos.
- Importar o exportar en otros formatos (JSON, Excel u otros).
- Elegir columnas, reordenarlas, mapear campos o configurar el separador o la codificación.
- Admitir codificaciones distintas de UTF-8.
- Actualizar, fusionar o sustituir artículos existentes: la importación solo añade.
- Vaciar o reemplazar el catálogo desde un archivo.
- Importar estados de artículo o préstamos.
- Editar o corregir las filas rechazadas dentro de la aplicación.
- Previsualizar la importación fila a fila o descargar un informe de errores.
- Programar exportaciones, guardarlas en la nube o recordar el último archivo usado.
- Mantener un historial de importaciones o exportaciones.
- Fijar un máximo de filas o de tamaño de archivo.

## 8. Criterios de finalización

- [ ] Las acciones «Exportar» e «Importar» están en el Catálogo, siempre visibles y habilitadas.
- [ ] La acción «Exportar» descarga un CSV con todo el catálogo, ignorando la búsqueda y el filtro por tipo.
- [ ] El archivo se llama `catalogo-AAAA-MM-DD.csv` con la fecha local, usa punto y coma, cabecera `Código;Nombre;Tipo`, UTF-8 con BOM y finales de línea CRLF.
- [ ] Los valores con separador, comillas o saltos de línea se entrecomillan y el archivo se puede reimportar tal cual.
- [ ] Los valores que empiezan por `=`, `+`, `-` o `@` no se interpretan como fórmulas en una hoja de cálculo y se reimportan sin cambios.
- [ ] Exportar con el catálogo vacío descarga un archivo con solo la cabecera y sin error.
- [ ] La importación reconoce el archivo por su contenido, interpreta UTF-8 con BOM opcional y exige la cabecera exacta `Código;Nombre;Tipo` en ese orden.
- [ ] Las líneas en blanco y las cabeceras repetidas se ignoran; las filas con un número de campos distinto de tres se rechazan.
- [ ] La importación añade artículos sin modificar ni borrar artículos ni préstamos existentes.
- [ ] Los códigos repetidos en el catálogo o dentro del archivo se omiten, conservando la primera aparición válida; una fila rechazada no reserva su código.
- [ ] Las filas con campos vacíos, tipo no admitido o longitudes superadas se rechazan sin impedir la carga de las válidas.
- [ ] Antes de aplicar se muestra un resumen de importadas, omitidas y rechazadas; si hay artículos importables se pide confirmación y se puede cancelar; si no los hay, no se ofrece confirmar.
- [ ] Cancelar la confirmación no modifica el catálogo.
- [ ] Tras confirmar se muestra el resumen final, se limpian la búsqueda y el filtro por tipo y el Catálogo, el filtro por tipo y el resumen de Inicio se actualizan sin recargar.
- [ ] El guardado es atómico: si falla, no se añade ningún artículo y se informa del error.
- [ ] Los artículos importados persisten tras recargar la página.
- [ ] Los archivos con solo cabecera, vacíos o con formato no reconocido no modifican el catálogo y se informan correctamente.
- [ ] Los acentos, las eñes y los emojis del archivo se conservan y se muestran bien.
- [ ] La funcionalidad se ve correctamente en tema claro y oscuro y en pantalla móvil, y no produce errores en la consola.
- [ ] `node --check js/storage.js`, `node --check js/logica.js` y `node --check js/app.js` terminan sin errores.
- [ ] `node --test` pasa en verde, con pruebas automáticas nuevas para el análisis y la generación del CSV, el entrecomillado, la validación, los duplicados y los contadores.
- [ ] Se ha realizado una prueba manual de: exportar catálogo lleno, exportar catálogo vacío, exportar con filtro activo, reimportar el archivo exportado, importar sobre catálogo vacío, importar con duplicados en catálogo y en archivo, importar filas inválidas, cancelar la confirmación, comprobar la actualización de Catálogo e Inicio y recargar para verificar la persistencia.
- [ ] La documentación visible y las reglas de mantenimiento se actualizan en el mismo cambio.
- [ ] No se ha roto ninguna funcionalidad anterior de Catálogo, Préstamos, devoluciones, Historial, Inicio o tema.

## 9. Dudas abiertas

Ninguna. Los extremos planteados en la revisión se resolvieron como detalles de especificación coherentes con las cinco decisiones aprobadas y con la constitución; quedan recogidos en la sección 10.

## 10. Decisiones de detalle adoptadas

| Tema | Resolución |
| --- | --- |
| Ubicación y disponibilidad | «Exportar» e «Importar» viven en el Catálogo y están siempre habilitadas, también con el catálogo vacío. |
| Tolerancia de la cabecera | Se ignora el BOM; se usa la primera línea no vacía; se recortan los espacios de cada celda; los tres nombres deben coincidir exactamente, en orden y con mayúsculas y tildes. |
| Orden de columnas | Fijo: `Código`, `Nombre`, `Tipo`. Cualquier otro orden o número de columnas es formato no reconocido; no se mapea. |
| Codificación al importar | UTF-8 con BOM opcional; cualquier otra codificación se rechaza como formato no reconocido. |
| Fin de línea y orden de exportación | CRLF en todas las líneas, incluida la última; filas en el orden del catálogo. |
| Entrecomillado | Obligatorio para valores con `;`, comillas dobles o saltos de línea, con comillas internas duplicadas; el importador lo interpreta. Se aplica también al código. |
| Fórmulas en hoja de cálculo | Se antepone un apóstrofo a los valores que empiezan por `=`, `+`, `-` o `@` y se retira al importar. |
| Líneas vacías y cabecera repetida | Se ignoran y no cuentan como filas; el salto de línea final también se ignora. |
| Número de campos | Una fila con menos o más de tres campos se rechaza; una cabecera con menos o más de tres es formato no reconocido. |
| Validación y duplicados | Primero se valida la fila y después se comprueba el duplicado; una fila rechazada no reserva su código. |
| Tipo | Se recorta el espacio sobrante y se exige coincidencia exacta con uno de los seis tipos del formulario. |
| Longitudes | Se cuentan como en los campos del formulario de alta; un emoji cuenta como dos caracteres. |
| Resumen previo | Siempre que el formato sea reconocido, incluso con cero importables; solo hay confirmación si hay al menos un artículo que importar. |
| Cancelar o cambiar de archivo | Cancelar el selector no hace nada; elegir otro archivo sustituye el resumen anterior y no acumula resultados. |
| Filtros al confirmar | Si se importa al menos un artículo, se limpian la búsqueda y el filtro por tipo, como al añadir a mano; si no, se conservan. |
| Persistencia y atomicidad | La importación se guarda de una sola vez; si el guardado falla, no se añade nada y se informa del error. |
| Extensión del archivo | No decide la validez: se acepta por contenido, con independencia de la extensión o del tipo declarado. |
| Fecha del nombre | Fecha local del dispositivo, no UTC. |
| Tamaño | Sin máximo funcional; objetivo de fluidez para 1.000 filas de datos. |
| Pruebas | Se añaden `node --check` de los tres archivos JS y `node --test` con casos de análisis, generación, validación, duplicados y contadores. |
