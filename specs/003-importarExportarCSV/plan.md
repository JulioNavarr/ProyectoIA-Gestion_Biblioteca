# Plan técnico 003 — Importar y exportar el catálogo en CSV

| Campo | Valor |
| --- | --- |
| Especificación | `specs/003-importarExportarCSV/spec.md` v1.1 |
| Fecha | 11 de diciembre de 2026 |
| Estado | Implementado y validado |
| Dependencias nuevas | Ninguna |
| Alcance | Implementar RF-1 a RF-13 de la especificación |

Este plan acompaña a `specs/003-importarExportarCSV/spec.md`. Respeta la constitución: HTML, CSS y JavaScript clásico sin dependencias, lógica pura separada de la interfaz, todo en español, datos en `localStorage`, texto escapado y pruebas con `node --test`. Cada parte indica qué RF cubre.

## 1. Resumen y cumplimiento de la constitución

La entrega añade dos acciones al Catálogo: «Exportar» descarga todo el catálogo en un CSV reimportable y «Importar» lee un CSV, valida sus filas, evita duplicados y añade los artículos válidos tras mostrar un resumen y pedir confirmación. Toda la transformación de datos se concentra en funciones puras de `js/logica.js`; `js/app.js` solo lee archivos, pinta, guarda y conecta eventos.

Cumplimiento de los seis principios:

1. **Tecnología mínima.** Solo HTML, CSS y JavaScript clásico. No se añaden dependencias, módulos, compilación, servidor ni base de datos. La lectura y la descarga usan APIs nativas del navegador.
2. **La especificación manda.** Se actualizan `README.md`, `docs/AGENTS.md` y `docs/MEMORY.md` en el mismo cambio. La spec 003 v1.1 es la referencia funcional y no se modifica.
3. **Lógica e interfaz separadas.** `js/logica.js` no toca el DOM, no lee `localStorage` ni `datos` globales. Las funciones que dependen de la fecha reciben `hoy` como parámetro. Solo `js/app.js` lee archivos, escribe en la página y guarda.
4. **Pruebas sin dependencias.** Se añade `tests/importarExportar.test.js` con `node --test`; se mantienen `node --check` y la prueba manual en el navegador.
5. **Datos a salvo.** Nada sale del navegador; el archivo se genera y se lee en el dispositivo. Todo texto del archivo se escapa antes de usarse en HTML. La importación es atómica y no modifica artículos ni préstamos existentes.
6. **Todo en español.** Identificadores, comentarios, mensajes, pruebas y documentación en español; solo quedan en inglés las palabras propias de HTML, CSS y JavaScript.

## 2. Archivos: creación y modificación

| Archivo | Estado | Responsabilidad | RF |
| --- | --- | --- | --- |
| `specs/003-importarExportarCSV/plan.md` | Crear | Este plan técnico. | Trazabilidad |
| `specs/003-importarExportarCSV/tasks.md` | Crear | Tareas de implementación en orden de dependencia. | Trazabilidad |
| `js/logica.js` | Modificar | Añadir la constante `TIPOS_ARTICULO`, la protección y retirada de fórmulas, el escapado y la generación del CSV, el nombre del archivo, el análisis del CSV, la validación de filas, la planificación de la importación con contadores y el texto del resumen. Exportar todo en `module.exports`. No toca DOM ni almacenamiento. | RF-2 a RF-10, RF-12 |
| `index.html` | Modificar | Añadir en el Catálogo las acciones «Exportar CSV» e «Importar CSV», el `input type="file"` oculto, la zona de resultado y el modal de resumen de importación. Subir las referencias de versión de `?v=10` a `?v=11`. No cambia la tabla ni los formularios existentes. | RF-1, RF-5, RF-10 a RF-13 |
| `css/styles.css` | Modificar | Estilos de la barra de acciones del Catálogo, del resultado y del resumen del modal, con ajustes móviles y variables de tema. Reutiliza `.modal`, `.modal__contenido`, `.modal__acciones`, `.boton` y `.tarjeta`. | RF-1, RF-10, RNF-6 |
| `js/app.js` | Modificar | Añadir el estado de la importación pendiente, la descarga del CSV, la lectura estricta del archivo, la apertura del resumen, la confirmación atómica, la cancelación, los mensajes de error, la limpieza de filtros y la actualización inmediata. Conectar los eventos nuevos. El resto de la lógica sigue en `js/logica.js`. | RF-1 a RF-13 |
| `tests/importarExportar.test.js` | Crear | Pruebas automáticas de generación, análisis, validación, duplicados, contadores, resumen y nombre del archivo, más una prueba de ida y vuelta. | RF-2 a RF-10, RF-12 |
| `README.md` | Modificar | Documentar la exportación e importación del catálogo, el formato CSV y su comportamiento. | RF-1 a RF-13 |
| `docs/AGENTS.md` | Modificar | Añadir `tests/importarExportar.test.js` a la estructura, dejar constancia de la nueva funcionalidad y actualizar el anti-caché a `?v=11`. | Mantenimiento |
| `docs/MEMORY.md` | Modificar | Registrar el estado, las decisiones y los aprendizajes de la importación y exportación, sin superar ~50 líneas. | Memoria |

### 2.1 Archivos que no se tocan

| Archivo | Motivo |
| --- | --- |
| `js/storage.js` | `cargarDatos()` y `guardarDatos(datos)` ya cubren la lectura y la escritura. `guardarDatos` devuelve `false` si falla, lo que permite guardar antes de confirmar la importación sin modificarlo. |
| `docs/constitution.md` | Los seis principios siguen vigentes. |
| `specs/003-importarExportarCSV/spec.md` | Aprobada en v1.1; el plan la implementa sin alterarla. |
| `tests/historial.test.js` y `tests/accionesArticulo.test.js` | Sirven de regresión; no se modifican. |

El repositorio está actualmente en `?v=10`, no en `?v=8`: la regla de `docs/AGENTS.md` obliga a subir la versión al editar CSS o JS, así que este cambio usa `?v=11` en todas las referencias de `index.html`.

## 3. Funciones puras nuevas en `js/logica.js`

Reglas comunes:

- Sin `document`, `window`, `localStorage` ni la variable global `datos`.
- No modifican los arrays ni los objetos recibidos; trabajan sobre copias.
- Devuelven datos, nunca HTML.
- La fecha se recibe como cadena `AAAA-MM-DD`; ninguna función llama a `hoyISO()`.
- Se exportan en el bloque `module.exports` para las pruebas de Node.

| Función o constante | Entrada | Salida | RF |
| --- | --- | --- | --- |
| `TIPOS_ARTICULO` | — | Constante con los seis tipos admitidos: `Libro`, `Revista`, `DVD`, `Ordenador`, `Juego`, `Otro`. | RF-9 |
| `protegerFormula(valor)` | Texto | El mismo texto, con un apóstrofo inicial si empieza por `=`, `+`, `-` o `@`. | RF-3 |
| `quitarMarcaFormula(valor)` | Texto | El texto sin un único apóstrofo inicial cuando va seguido de `=`, `+`, `-` o `@`. | RF-6 |
| `escaparCampoCSV(valor)` | Texto | Campo entrecomillado si contiene `;`, `"`, CR o LF; las comillas dobles internas se duplican. | RF-3, RF-6 |
| `generarCSV(articulos)` | Lista de artículos | Cadena completa: BOM, cabecera `Código;Nombre;Tipo`, una fila por artículo en orden del catálogo, CRLF al final de cada línea y sin estado. | RF-2, RF-3, RF-4 |
| `nombreArchivoCatalogo(hoy)` | Fecha `AAAA-MM-DD` | `catalogo-AAAA-MM-DD.csv`. | RF-2 |
| `analizarCSV(texto)` | Texto completo del archivo | `{ reconocido, motivo, filas }`: reconoce BOM, finales CRLF/LF/CR, cabecera exacta, líneas vacías, cabeceras repetidas y campos entrecomillados; `filas` contiene arrays de campos sin interpretar. | RF-5, RF-6, RF-13 |
| `validarFilaArticulo(fila)` | Array de campos | `{ valido, motivos, codigo, nombre, tipo }`: exige tres campos, recorta espacios, retira la marca de fórmula, comprueba campos obligatorios, tipo exacto y longitudes. | RF-9 |
| `planificarImportacion(filas, articulosExistentes)` | Filas del CSV y catálogo actual | `{ importables, omitidas, rechazadas }`: valida primero, comprueba después duplicados contra el catálogo y contra lo ya aceptado, conserva la primera aparición válida y no muta la entrada. | RF-7, RF-8, RF-9, RF-10, RF-12 |
| `textoResumenImportacion(plan, momento)` | Resultado de la planificación y `'previo'` o `'final'` | Texto en español con los tres contadores y singular/plural correctos. | RF-10, RF-11, RF-12 |

Funciones existentes que se reutilizan sin cambios: `esNombreVacio` para el nombre, `generarId` y `crearArticulo` en `js/app.js` para dar de alta cada artículo importado.

## 4. Diseño del análisis, la generación y la planificación (pseudocódigo)

### 4.1 Generación del CSV

```text
ALGORITMO protegerFormula(valor)
  si valor empieza por '=', '+', '-' o '@':
    devolver "'" + valor
  devolver valor
FIN

ALGORITMO escaparCampoCSV(valor)
  si valor contiene ';', '"', CR o LF:
    devolver '"' + reemplazar cada '"' por '""' en valor + '"'
  devolver valor
FIN

ALGORITMO generarCSV(articulos)
  lineas <- ['Código;Nombre;Tipo']
  para cada articulo en articulos:
    codigo <- escaparCampoCSV(protegerFormula(String(articulo.codigo)))
    nombre <- escaparCampoCSV(protegerFormula(String(articulo.nombre)))
    tipo   <- escaparCampoCSV(String(articulo.tipo))
    añadir a lineas (codigo + ';' + nombre + ';' + tipo)
  devolver BOM + unir(lineas, CRLF) + CRLF
FIN

ALGORITMO nombreArchivoCatalogo(hoy)
  devolver 'catalogo-' + hoy + '.csv'
FIN
```

Notas:

- El BOM se representa con el carácter `\uFEFF` al principio de la cadena; al descargar como UTF-8 se convierte en los bytes `EF BB BF`.
- La última línea también termina en CRLF.
- No se exporta la columna de estado.
- El orden es el del array `datos.articulos`, sin ordenar.
- `escaparCampoCSV` se aplica también al tipo, aunque sus valores no contengan caracteres especiales.
- La protección de fórmulas solo se aplica a código y nombre, que son los campos de texto libre.

### 4.2 Análisis del CSV

El análisis recorre el texto carácter a carácter para respetar los saltos de línea y los puntos y coma dentro de campos entrecomillados.

```text
ALGORITMO analizarCSV(texto)
  si texto empieza por BOM:
    quitar el BOM

  si texto está vacío:
    devolver { reconocido: false, motivo: 'vacio', filas: [] }

  filas <- []
  campos <- []
  campo <- ''
  entreComillas <- false
  hayContenido <- false
  i <- 0

  mientras i < longitud(texto):
    c <- texto[i]
    si entreComillas:
      si c = '"':
        si texto[i+1] = '"':
          campo <- campo + '"'
          i <- i + 2
        si no:
          entreComillas <- false
          i <- i + 1
      si no:
        campo <- campo + c
        i <- i + 1
    si no:
      si c = '"' y campo está vacío:
        entreComillas <- true
        hayContenido <- true
        i <- i + 1
      si no si c = ';':
        añadir campo a campos
        campo <- ''
        hayContenido <- true
        i <- i + 1
      si no si c = CR o c = LF:
        si hayContenido:
          añadir campo a campos
          añadir campos a filas
        campos <- []
        campo <- ''
        hayContenido <- false
        si c = CR y texto[i+1] = LF:
          i <- i + 1
        i <- i + 1
      si no:
        si c no es espacio ni tabulador:
          hayContenido <- true
        campo <- campo + c
        i <- i + 1

  si entreComillas:
    devolver { reconocido: false, motivo: 'comillas', filas: [] }

  si hayContenido:
    añadir campo a campos
    añadir campos a filas

  si filas está vacío:
    devolver { reconocido: false, motivo: 'sin-cabecera', filas: [] }

  cabecera <- recortar espacios de cada celda de filas[0]
  si cabecera no es exactamente ['Código', 'Nombre', 'Tipo']:
    devolver { reconocido: false, motivo: 'cabecera', filas: [] }

  datos <- []
  para cada fila en filas desde la segunda:
    si fila tiene exactamente las mismas celdas que la cabecera tras recortar:
      ignorar
    si no:
      añadir fila a datos

  devolver { reconocido: true, motivo: null, filas: datos }
FIN
```

Notas del análisis:

- La cabecera se busca en la primera línea no vacía; las líneas vacías anteriores se descartan.
- Una línea en blanco es la que solo contiene espacios o tabuladores. Una línea con `;` no es blanca aunque sus campos estén vacíos: se conserva y la validación la rechaza si no tiene tres campos.
- La comparación de la cabecera es exacta en mayúsculas y tildes, tras recortar espacios de cada celda.
- Una cabecera con dos o cuatro columnas, o con otro orden, devuelve `reconocido: false`.
- Las filas con dos o cuatro campos no son un error de formato: se devuelven y `validarFilaArticulo` las rechaza.
- Una cabecera repetida se ignora; una fila idéntica a la cabecera no se cuenta como dato.
- Un entrecomillado sin cerrar invalida el archivo completo.
- Un campo entrecomillado puede contener `;`, comillas dobles escapadas y saltos de línea; la fila se cuenta como una sola.
- El BOM se elimina antes de comparar la cabecera.
- La codificación no se detecta aquí: `js/app.js` decodifica el archivo con UTF-8 estricto antes de llamar a esta función. Si la decodificación falla, no se llega al análisis y se muestra el error de formato.

### 4.3 Planificación de la importación

```text
ALGORITMO normalizarCodigo(codigo)
  devolver String(codigo).trim().toLowerCase()
FIN

ALGORITMO validarFilaArticulo(fila)
  si fila no tiene exactamente 3 campos:
    devolver { valido: false, motivos: ['campos'] }

  codigo <- quitarMarcaFormula(recortar(fila[0]))
  nombre <- quitarMarcaFormula(recortar(fila[1]))
  tipo   <- quitarMarcaFormula(recortar(fila[2]))

  motivos <- []
  si codigo está vacío:
    añadir 'codigo' a motivos
  si esNombreVacio(nombre):
    añadir 'nombre' a motivos
  si tipo no pertenece exactamente a TIPOS_ARTICULO:
    añadir 'tipo' a motivos
  si longitud(codigo) > 20:
    añadir 'codigo-largo' a motivos
  si longitud(nombre) > 80:
    añadir 'nombre-largo' a motivos

  si motivos no está vacío:
    devolver { valido: false, motivos, codigo, nombre, tipo }
  devolver { valido: true, motivos: [], codigo, nombre, tipo }
FIN

ALGORITMO planificarImportacion(filas, articulosExistentes)
  existentes <- conjunto de normalizarCodigo(articulo.codigo)
  aceptados  <- conjunto vacío
  importables <- []
  omitidas   <- 0
  rechazadas <- 0

  para cada fila en filas:
    resultado <- validarFilaArticulo(fila)

    si resultado no es válido:
      rechazadas <- rechazadas + 1
      continuar

    clave <- normalizarCodigo(resultado.codigo)
    si clave está en existentes o clave está en aceptados:
      omitidas <- omitidas + 1
      continuar

    añadir clave a aceptados
    añadir { codigo, nombre, tipo } a importables

  devolver { importables, omitidas, rechazadas }
FIN
```

Notas:

- La validación va antes que la comprobación de duplicados: una fila rechazada no reserva su código.
- Los duplicados se comparan sin distinguir mayúsculas de minúsculas, con el código ya recortado.
- Se compara contra los códigos del catálogo y contra los códigos ya aceptados del propio archivo.
- La longitud se mide con la misma regla que los campos del formulario: `String(valor).length`, de modo que un emoji cuenta como dos.
- El tipo debe coincidir exactamente con uno de los seis; no se aceptan otras capitalizaciones.
- `textoResumenImportacion` solo formatea los contadores: por ejemplo, `«Se importarán 3 artículos · 2 omitidos por duplicado · 1 rechazado»`; el texto final usa `«3 artículos importados · …»`. El detalle exacto de concordancia se cubre con pruebas.

## 5. Cómo se pinta en la interfaz

### 5.1 Estructura HTML del Catálogo

Se añade, dentro de `#panel-catalogo` y debajo de `.panel__cabecera`, una barra siempre visible:

| Zona | Elemento | Contenido | RF |
| --- | --- | --- | --- |
| Acciones | `#boton-exportar-catalogo` | Botón «Exportar CSV». | RF-1, RF-2 |
| Acciones | `#boton-importar-catalogo` | Botón «Importar CSV». | RF-1, RF-5 |
| Acciones | `#archivo-importar` | `input type="file"` oculto, con `accept=".csv,text/csv"` solo como sugerencia; la validez depende del contenido. | RF-5, RF-6 |
| Resultado | `#resultado-importacion` | Párrafo `role="status"` y `aria-live="polite"` con el resumen final o el error; oculto al inicio. | RF-10 a RF-13 |
| Modal | `#modal-importacion` | Contenedor `role="dialog"`, `aria-modal="true"` y `aria-labelledby` al título. | RF-10 a RF-12 |
| Modal | `#modal-importacion-nombre` | Nombre del archivo elegido. | RF-5 |
| Modal | `#modal-importacion-resumen` | Resumen previo con los tres contadores. | RF-10 |
| Modal | `#modal-importacion-nota` | Aviso de que no hay artículos que importar, si procede. | RF-12 |
| Modal | `#modal-importacion-error` | Error de guardado, oculto por defecto. | RF-11 |
| Modal | `#modal-importacion-confirmar` | Botón «Confirmar importación». | RF-10, RF-11 |
| Modal | `#modal-importacion-cancelar` | Botón «Cancelar». | RF-10 |
| Modal | `#modal-importacion-cerrar` | Botón «Cerrar» para el caso sin artículos importables. | RF-12 |

La barra de acciones no se oculta con el catálogo vacío ni con filtros activos. El `input` de archivo no se muestra; se activa desde el botón «Importar CSV».

### 5.2 Estado de la interfaz

- `importacionPendiente`: `null` o `{ nombreArchivo, plan }`, donde `plan` es el resultado de `planificarImportacion`.
- Vive solo en memoria; no se guarda en `localStorage` ni se recupera al recargar.
- Al elegir un archivo válido, se sustituye por completo el valor anterior; no se acumulan resultados.
- Al cancelar, cerrando el modal, o tras aplicar la importación, vuelve a `null`.
- El `input` de archivo se vacía después de cada selección para permitir volver a elegir el mismo archivo.

### 5.3 Flujo de exportación

1. El botón «Exportar CSV» llama a `generarCSV(datos.articulos)` y a `nombreArchivoCatalogo(hoyISO())`.
2. Se crea un `Blob` con el texto y tipo `text/csv;charset=utf-8`.
3. Se crea un objeto URL temporal, se usa un enlace con `download` y se revoca la URL después.
4. No se leen los filtros ni el buscador; se exporta el catálogo completo, también si está vacío (solo cabecera).
5. No se modifica ningún dato.

### 5.4 Flujo de importación

1. «Importar CSV» oculta el resultado anterior y activa `#archivo-importar`.
2. Si el usuario cancela el diálogo, no ocurre nada.
3. Al elegir un archivo, se lee su contenido como bytes y se decodifica con UTF-8 estricto.
4. Si la decodificación falla, se muestra un error y no se abre el resumen.
5. Se llama a `analizarCSV(texto)`. Si no se reconoce, se muestra un error y no se abre el resumen.
6. Si se reconoce, se llama a `planificarImportacion(filas, datos.articulos)`.
7. Se guarda el plan en `importacionPendiente`, se rellena el modal y se abre.
8. El resumen previo muestra siempre los tres contadores, aunque sean cero.
9. Si hay al menos un artículo importable, se muestran «Cancelar» y «Confirmar importación».
10. Si no hay artículos importables, se oculta «Confirmar» y «Cancelar», se muestra «Cerrar» y una nota que indica que no se añadirá nada.
11. «Cancelar» cierra el modal, descarta el plan y no modifica el catálogo.
12. «Confirmar importación» aplica el plan de forma atómica; si el guardado falla, el modal sigue abierto con un error y no se modifica el catálogo; si tiene éxito, cierra el modal, muestra el resumen final y actualiza la interfaz.

### 5.5 Confirmación atómica y actualización

```text
ALGORITMO confirmarImportacion()
  si no hay importacionPendiente o no tiene artículos importables:
    cerrar modal
    devolver

  nuevos <- para cada artículo importable: crearArticulo(codigo, nombre, tipo)
  candidatos <- {
    articulos: datos.articulos concatenado con nuevos,
    prestamos: datos.prestamos
  }

  si guardarDatos(candidatos) es falso:
    mostrar error en el modal
    mantener el modal abierto
    devolver

  datos <- candidatos
  si el plan tiene al menos un artículo importable:
    limpiar #buscar y #filtro-tipo
  cerrar modal
  importacionPendiente <- null
  renderizarTodo()
  mostrar resumen final en #resultado-importacion
  mostrar mensaje de éxito temporal
FIN
```

Detalles:

- Se guarda antes de asignar `datos`, de modo que un fallo de cuota no deja el catálogo a medias.
- `crearArticulo` asigna un `id` nuevo y deja `estado: 'disponible'`; no se crean préstamos.
- Los artículos existentes y sus préstamos no se tocan.
- Si hay al menos un artículo importado, se limpian búsqueda y filtro de tipo para que los importados se vean, igual que al añadir un artículo a mano.
- Si no se importa ninguno, no se llega a confirmar; los filtros se conservan.
- `renderizarTodo()` actualiza Catálogo, contador, opciones de tipo, Inicio y el resto de secciones.
- El resumen final queda en `#resultado-importacion`; `mostrarMensaje` da además un aviso temporal.

### 5.6 Mensajes de error

| Situación | Mensaje y lugar | RF |
| --- | --- | --- |
| Archivo vacío, no legible o no UTF-8 | Mensaje de error en `#resultado-importacion` y aviso temporal; sin modal. | RF-13 |
| Cabecera, orden de columnas o entrecomillado incorrectos | Mensaje de error en `#resultado-importacion`; sin modal. | RF-13 |
| Archivo con solo cabecera o sin artículos válidos | Modal con resumen de ceros y nota; sin confirmar. | RF-12 |
| Fallo de guardado | Error dentro del modal; el catálogo no cambia. | RF-11 |

### 5.7 Eventos nuevos

| Control | Evento | Efecto | RF |
| --- | --- | --- | --- |
| `#boton-exportar-catalogo` | `click` | Genera y descarga el CSV completo. | RF-1, RF-2 |
| `#boton-importar-catalogo` | `click` | Activa el selector de archivo. | RF-1, RF-5 |
| `#archivo-importar` | `change` | Lee, analiza, planifica y abre el resumen; vacía el input. | RF-5, RF-6, RF-10, RF-13 |
| `#modal-importacion-cancelar` | `click` | Descarta el plan y cierra. | RF-10 |
| `#modal-importacion-confirmar` | `click` | Aplica la importación atómica. | RF-10, RF-11 |
| `#modal-importacion-cerrar` | `click` | Cierra el resumen sin cambios. | RF-12 |

### 5.8 Accesibilidad

- Los botones tienen texto visible y `type="button"`.
- El modal usa `role="dialog"`, `aria-modal="true"` y un título asociado.
- El resumen y el resultado usan `role="status"` y `aria-live="polite"`.
- El foco pasa al botón principal del modal al abrirlo y vuelve a «Importar CSV» al cerrarlo.
- El selector de archivo conserva una etiqueta accesible mediante el botón que lo activa.
- Los mensajes de error se anuncian por el mismo `role="status"`.

## 6. Decisiones técnicas y alternativas descartadas

| Decisión | Justificación | Alternativa descartada |
| --- | --- | --- |
| **D-1. Toda la transformación en `js/logica.js`** | Cumple la separación lógica/interfaz y permite probar sin DOM. | Implementar el análisis y la generación en `js/app.js`. Se descarta porque no se podría probar con `node --test` y duplicaría reglas. |
| **D-2. Analizador carácter a carácter** | Respeta `;`, comillas dobles y saltos de línea dentro de campos entrecomillados. | Dividir por líneas y luego por `;`. Se descarta porque rompe los campos con saltos de línea y las comillas escapadas. |
| **D-3. Lectura estricta con `TextDecoder('utf-8', { fatal: true })`** | Distingue un archivo que no es UTF-8 y cumple RF-6 y RF-13. | `FileReader.readAsText(archivo, 'utf-8')`. Se descarta porque sustituye los bytes inválidos y no permite detectar la codificación incorrecta. |
| **D-4. Descarga con `Blob` y objeto URL** | Mantiene el archivo en el dispositivo, respeta el BOM y funciona sin servidor. | Enlace `data:` con el CSV codificado. Se descarta por tamaño, por el manejo del BOM y por las limitaciones de algunos navegadores. |
| **D-5. Modal para el resumen previo** | Permite mostrar los tres contadores y pedir confirmación sin ambigüedad, con teclado y lector de pantalla. | Mostrar solo un mensaje temporal y aplicar directamente. Se descarta porque la importación es irreversible y la spec exige confirmación. |
| **D-6. Guardar antes de asignar `datos`** | Garantiza atomicidad: si falla la cuota, el catálogo no cambia y no hay que deshacer nada. | Modificar `datos`, guardar y revertir si falla. Se descarta porque un fallo deja estados intermedios y complica el rollback. |
| **D-7. Limpiar búsqueda y filtro de tipo solo si se importa algo** | Coincide con el comportamiento actual al añadir un artículo y hace visibles los importados; si no hay cambios, conserva el contexto. | Limpiar siempre o no limpiar nunca. Se descarta porque contradice la spec o esconde los artículos importados. |
| **D-8. No tocar `js/storage.js`** | `guardarDatos` ya devuelve `false` y la importación puede usarlo tal cual. | Añadir una función de guardado especial. Se descarta por innecesaria. |
| **D-9. Reutilizar `crearArticulo` y `generarId`** | Los artículos importados son idénticos a los creados a mano y no se duplica la creación. | Construir objetos a mano en el controlador. Se descarta por riesgo de olvidar `estado` o el `id`. |
| **D-10. Fecha local con `hoyISO()`** | `hoyISO()` ya usa `getFullYear`, `getMonth` y `getDate`, por lo que el nombre del archivo sigue la fecha del dispositivo y no UTC. | Usar `toISOString()`. Se descarta porque puede cambiar el día cerca de medianoche. |
| **D-11. Anti-caché de `?v=10` a `?v=11`** | Es la versión real del repositorio y la regla de `AGENTS.md` obliga a subirla al editar CSS o JS. | Mantener `?v=10` o usar `?v=9`, que ya está superado. Se descarta porque el navegador podría reutilizar archivos antiguos. |
| **D-12. Protección de fórmulas con apóstrofo** | Evita que una hoja de cálculo ejecute valores que empiezan por `=`, `+`, `-` o `@` y permite la ida y vuelta. | Confiar solo en las comillas dobles. Se descarta porque las hojas de cálculo siguen interpretando el valor como fórmula. |

## 7. Estrategia de pruebas con `node --test`

### 7.1 Pruebas automáticas

Archivo nuevo: `tests/importarExportar.test.js`. Usa `node:test`, `node:assert/strict` y `require('../js/logica.js')`. Sin DOM ni `localStorage`.

| Bloque | Casos | RF |
| --- | --- | --- |
| Generación | Catálogo vacío devuelve BOM + cabecera + CRLF; dos artículos generan dos filas en orden; la última línea termina en CRLF; no aparece la columna de estado. | RF-3, RF-4 |
| Entrecomillado de exportación | Código, nombre y tipo con `;`, comillas dobles y saltos de línea; las comillas internas se duplican; un nombre con salto de línea sigue siendo una sola fila tras reanalizar. | RF-3, RF-6 |
| Fórmulas | Código o nombre que empieza por `=`, `+`, `-` o `@` se exporta con apóstrofo; al analizarlo se recupera el valor original. | RF-3, RF-6 |
| Nombre del archivo | `nombreArchivoCatalogo('2026-12-11')` devuelve `catalogo-2026-12-11.csv`. | RF-2 |
| Análisis válido | BOM, CRLF, LF y CR; cabecera con espacios; líneas vacías antes, en medio y al final; cabecera repetida ignorada; salto final ignorado. | RF-6 |
| Análisis inválido | Archivo vacío; sin cabecera; cabecera en minúsculas o sin tildes; cabecera con dos o cuatro columnas; orden distinto; comillas sin cerrar. | RF-6, RF-13 |
| Campos entrecomillados | Campo con `;`, con comillas escapadas y con salto de línea; una fila con cuatro campos se devuelve para que la validación la rechace. | RF-6, RF-9 |
| Líneas con separadores | Una línea con `;` no se confunde con una línea en blanco: llega a la validación y se rechaza por no tener tres campos. | RF-6, RF-9 |
| Validación | Fila de dos o cuatro campos; campos vacíos; tipo `libro` o `PDF`; código de 21 caracteres; nombre de 81; código de 20 y nombre de 80 válidos; emoji que cuenta como dos. | RF-9 |
| Duplicados | Código existente con otras mayúsculas; código repetido en el archivo; primera aparición inválida y segunda válida; duplicado tras recortar espacios. | RF-8 |
| Contadores | Mezcla de válidos, omitidos y rechazados; todos rechazados; todos omitidos; archivo solo con cabecera. | RF-7, RF-10, RF-12 |
| Resumen | Singular y plural en los tres contadores y diferencia entre texto previo y final. | RF-10, RF-11, RF-12 |
| Ida y vuelta | `planificarImportacion(analizarCSV(generarCSV(articulos)).filas, [])` devuelve los mismos códigos, nombres y tipos y cero rechazados. | RF-2, RF-3, RF-6, RF-7 |
| No mutación | `generarCSV`, `analizarCSV` y `planificarImportacion` no alteran los arrays recibidos. | RF-7, RF-8 |

Comandos:

```text
node --check js/storage.js
node --check js/logica.js
node --check js/app.js
node --test
```

También se puede ejecutar solo el archivo nuevo:

```text
node --test tests/importarExportar.test.js
```

### 7.2 Pruebas manuales en el navegador

| RF | Comprobación manual |
| --- | --- |
| RF-1 | Las acciones «Exportar CSV» e «Importar CSV» están en el Catálogo, visibles con el catálogo vacío y con filtros activos. |
| RF-2 | Se descarga `catalogo-AAAA-MM-DD.csv` con todo el catálogo aunque haya búsqueda o filtro; la fecha coincide con la local. |
| RF-3 | El archivo abre en una hoja de cálculo, tiene BOM, punto y coma, cabecera y CRLF; un nombre con `;` o comillas se conserva. |
| RF-4 | Con el catálogo vacío se descarga un archivo con solo la cabecera. |
| RF-5 | Cancelar el selector no hace nada; elegir otro archivo sustituye el resumen; el input se puede reutilizar. |
| RF-6 | Se acepta un archivo exportado por la app, con BOM o sin BOM, con CRLF o LF; se rechaza uno con cabecera incorrecta o codificación no UTF-8. |
| RF-7 | Importar añade artículos, no modifica los existentes, no crea préstamos y se conservan al recargar. |
| RF-8 | Un código existente con otras mayúsculas y un código repetido en el archivo se omiten; la primera aparición válida gana. |
| RF-9 | Se rechazan filas vacías, tipos no admitidos, códigos de más de 20 y nombres de más de 80; las válidas se importan. |
| RF-10 | El modal muestra los tres contadores y pide confirmación; cancelar no cambia nada. |
| RF-11 | Confirmar muestra el resumen final, limpia búsqueda y filtro y actualiza Catálogo e Inicio sin recargar. |
| RF-12 | Un archivo solo con cabecera o sin filas válidas muestra el resumen de ceros y no ofrece confirmar. |
| RF-13 | Un archivo vacío, ilegible o con cabecera incorrecta muestra un error y no modifica el catálogo. |

Comprobaciones transversales:

- Tema claro y oscuro; modal y barra de acciones legibles.
- Móvil: acciones apiladas, modal sin desbordamiento y tabla sin desplazamiento horizontal.
- 1.000 filas de prueba: lectura, resumen y confirmación sin esperas perceptibles.
- Caracteres `<b>`, tildes, eñes y emojis se muestran literalmente y se conservan.
- Regresión de Catálogo, Préstamos, devoluciones, Historial, Inicio y tema.
- Sin errores en la consola.
- Limpiar los datos de prueba de `localStorage` al terminar.

## 8. Cobertura de RF por parte

| RF | Lógica pura | Interfaz y eventos | Prueba automática | Tareas |
| --- | --- | --- | --- | --- |
| RF-1 | — | Barra de acciones del Catálogo y eventos. | — | T6, T8, T9 |
| RF-2 | `generarCSV`, `nombreArchivoCatalogo` | Descarga con `Blob` y `hoyISO()`. | Sí | T1, T4, T8 |
| RF-3 | `generarCSV`, `escaparCampoCSV`, `protegerFormula` | Descarga del archivo. | Sí | T1, T4 |
| RF-4 | `generarCSV([])` | Descarga con catálogo vacío. | Sí | T1, T4 |
| RF-5 | — | Botón, selector, cancelación y sustitución del plan. | — | T6, T8 |
| RF-6 | `analizarCSV`, `quitarMarcaFormula` | Lectura UTF-8 estricta y errores. | Sí | T2, T4, T8 |
| RF-7 | `planificarImportacion` | Confirmación, guardado y persistencia. | Sí | T3, T5, T9 |
| RF-8 | `planificarImportacion` | Resumen de omitidas. | Sí | T3, T5 |
| RF-9 | `validarFilaArticulo`, `planificarImportacion` | Resumen de rechazadas. | Sí | T3, T5 |
| RF-10 | `textoResumenImportacion` | Modal previo, confirmar y cancelar. | Sí | T3, T5, T6, T8 |
| RF-11 | `textoResumenImportacion` | Guardado atómico, resumen final, limpieza de filtros y actualización. | Parcial | T9 |
| RF-12 | `planificarImportacion`, `textoResumenImportacion` | Modal sin confirmación y nota de cero. | Sí | T3, T5, T6, T9 |
| RF-13 | `analizarCSV` | `TextDecoder` estricto y mensajes de error. | Sí | T2, T4, T8 |
| RNF-1 a RNF-8 | — | Textos, estilos, accesibilidad y regresiones. | — | T6, T7, T10 |

## 9. Orden de implementación

1. Lógica pura de generación y nombre del archivo.
2. Lógica pura de análisis del CSV.
3. Lógica pura de validación, planificación y resumen.
4. Pruebas automáticas de generación, análisis e ida y vuelta.
5. Pruebas automáticas de validación, duplicados, contadores y resumen.
6. Estructura HTML del Catálogo y del modal; subir `?v=11`.
7. Estilos de acciones, resultado y modal.
8. Controlador de exportación, lectura de archivo y resumen previo.
9. Confirmación atómica, cancelación, limpieza de filtros, resumen final y eventos.
10. Documentación, verificación automática y prueba manual completa.

## 10. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El analizador no respeta comillas o saltos de línea | Probar campos con `;`, comillas escapadas y saltos, y la ida y vuelta completa. |
| Un archivo no UTF-8 se cuela con caracteres raros | `TextDecoder` con `fatal: true`; probar un archivo en Windows-1252. |
| Un fallo de cuota deja artículos a medias | Guardar el estado candidato antes de asignar `datos`; probar el flujo de error si es posible. |
| La importación duplica códigos por mayúsculas | Normalizar con `trim().toLowerCase()` tanto el catálogo como el archivo y probarlo. |
| El modal no se puede usar con teclado | Foco inicial en el botón principal, `role="dialog"`, etiquetas visibles y retorno de foco. |
| Se olvida limpiar los filtros y no se ven los importados | Limpiar búsqueda y filtro solo cuando hay al menos un artículo importado. |
| La documentación o el anti-caché quedan desactualizados | Tarea final obligatoria con `README.md`, `AGENTS.md`, `MEMORY.md` y `?v=11`. |
