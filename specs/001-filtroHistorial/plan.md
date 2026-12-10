# Plan técnico 001 — Filtros del Historial

| Campo | Valor |
| --- | --- |
| Especificación | `specs/001-filtroHistorial/spec.md` v1.1 |
| Fecha | 10 de diciembre de 2026 |
| Estado | Plan para revisión |
| Dependencias nuevas | Ninguna |
| Alcance | Implementar RF-1 a RF-13 de la especificación |

## 1. Resumen y cumplimiento de la constitución

El plan sustituye el desplegable de artículo del Historial por cuatro filtros combinables y una tabla con todos los préstamos. La lógica de filtrado, estados y orden se concentra en funciones puras; la interfaz se limita a leer controles, llamar a esas funciones y pintar el resultado.

Cumplimiento de los seis principios:

1. **Tecnología mínima.** Solo HTML, CSS y JavaScript clásico. No se añaden dependencias, módulos de navegador, compilación, servidor ni base de datos. Las pruebas usan el runner integrado de Node.
2. **La especificación manda.** El cambio actualiza `README.md` y `docs/AGENTS.md` en la misma entrega. La spec `001-filtroHistorial` es la referencia funcional.
3. **Lógica e interfaz separadas.** Las funciones nuevas de cálculo viven en `js/logica.js`, no tocan el DOM, no leen `datos` globales y reciben `hoy` como parámetro cuando dependen de la fecha. Solo `renderizarHistorial`, los manejadores de eventos y el controlador de sugerencias escriben en la página.
4. **Pruebas sin dependencias.** Se añaden pruebas con `node --test` y se mantienen `node --check` y la prueba manual en el navegador. No se incorporan herramientas externas.
5. **Datos a salvo.** No se guardan datos nuevos ni se envían fuera del navegador. Todo texto de usuario se escapa antes de `innerHTML`. Las confirmaciones de borrado no cambian.
6. **Todo en español.** Nombres de funciones, comentarios, etiquetas, mensajes, pruebas y documentación en español; solo quedan en inglés las palabras propias del lenguaje y de las APIs.

## 2. Archivos y responsabilidades

### 2.1 Archivos nuevos

| Archivo | Responsabilidad | RF que cubre |
| --- | --- | --- |
| `js/logica.js` | Lógica pura compartida: normalización de texto, etiqueta de artículo, estado de préstamo, opciones con historial, sugerencias, filtrado y orden. Sin DOM, sin `localStorage`, sin estado global mutable. Exporta sus funciones para las pruebas cuando se ejecuta en Node. | RF-2, RF-3, RF-4, RF-5, RF-6, RF-7, RF-8, RF-10, RF-11 |
| `tests/historial.test.js` | Pruebas automáticas de las funciones puras con `node:test` y `node:assert/strict`. Usa datos de prueba y una fecha `hoy` fija. | RF-2 a RF-8, RF-10, RF-11 |
| `specs/001-filtroHistorial/plan.md` | Este documento. | Trazabilidad de todos los RF |

### 2.2 Archivos modificados

| Archivo | Responsabilidad y cambios | RF que cubre |
| --- | --- | --- |
| `index.html` | Sustituir el desplegable de artículo por los cuatro filtros, los dos buscadores con sus listas de sugerencias y el botón «Limpiar filtros». Añadir la columna «Artículo» y actualizar el texto introductorio y el estado vacío. Cargar `js/logica.js` antes de `js/app.js`. Subir las referencias de versión a `?v=7`. | RF-1, RF-2, RF-3, RF-4, RF-5, RF-6, RF-8, RF-9, RF-10, RF-11, RF-12 |
| `css/styles.css` | Reutilizar los estilos de `.buscador` de Préstamos. Añadir la rejilla de los cuatro filtros, la fila de acciones, el estado deshabilitado de campos y botón, la celda de artículo y los ajustes responsive. Mantener temas claro y oscuro. | RF-1, RF-2, RF-3, RF-4, RF-5, RF-6, RF-7, RF-8, RF-9, RF-10, RF-11, RF-12 |
| `js/app.js` | Retirar el código del select de Historial y el helper `opcionesArticulo` si queda sin uso. Incorporar el controlador genérico de sugerencias, el pintado del Historial, el resumen, los estados vacíos, la limpieza de filtros, el reinicio al cambiar de pestaña y la adaptación del acceso directo desde Catálogo. Mover `estadoPrestamo` y `etiquetaArticulo` a `js/logica.js`. El render del Historial obtiene un único `hoyISO()` y lo pasa a las funciones puras; los usos existentes de `estadoPrestamo` pasan `hoyISO()` explícitamente. | RF-1 a RF-13 |
| `README.md` | Actualizar la descripción de Historial: todos los préstamos, cuatro filtros, botón de limpieza, reinicio al cambiar de pestaña y versión `?v=7`. | RF-1 a RF-13 |
| `docs/AGENTS.md` | Añadir `js/logica.js` y `tests/` a la estructura, documentar `node --test`, actualizar la versión `?v=7` y dejar claro que la lógica pura vive separada de la interfaz. | Mantenimiento y RF-1 a RF-13 |
| `docs/MEMORY.md` | Registrar el estado del Historial, las decisiones de filtrado, el reinicio al cambiar de pestaña y el uso de `js/logica.js`. Mantener el límite aproximado de 50 líneas. | Memoria del proyecto |

### 2.3 Archivos que no se tocan

| Archivo | Motivo |
| --- | --- |
| `js/storage.js` | La persistencia y las claves de `localStorage` no cambian. |
| `docs/constitution.md` | Los seis principios siguen vigentes sin modificaciones. |
| `specs/001-filtroHistorial/spec.md` | La especificación está cerrada; el plan la implementa sin alterar sus requisitos. |

## 3. Lógica pura de `js/logica.js`

### 3.1 Reglas de diseño

- Ninguna función accede a `document`, `window`, `localStorage` ni a la variable global `datos`.
- Ninguna función llama a `hoyISO()` por dentro. La fecha se pasa como parámetro `hoy` a las funciones que la necesitan.
- Ninguna función modifica los arrays u objetos recibidos; cuando ordena, trabaja sobre una copia.
- Las funciones devuelven datos, no HTML. El escapado y la construcción de filas corresponden a `js/app.js`.
- El archivo termina con una guarda que detecta `module.exports`: en Node exporta las funciones para las pruebas; en el navegador no hace nada. No se usa `type="module"` ni ninguna dependencia.

### 3.2 Funciones

| Función | Entrada | Salida | ¿Usa `hoy`? | RF |
| --- | --- | --- | --- | --- |
| `normalizarTexto(texto)` | Texto de cualquier tipo | Texto en minúsculas, con las vocales acentuadas y la diéresis reducidas a su vocal base, sin espacios sobrantes y con espacios internos colapsados; la ñ se conserva como letra distinta | No | RF-5, RF-6 |
| `coincideTexto(valor, busqueda)` | Valor y texto buscado | Verdadero si la búsqueda está vacía o si el valor normalizado contiene la búsqueda normalizada | No | RF-5, RF-6 |
| `etiquetaArticulo(articulo)` | Artículo | Texto «código · nombre»; cadena vacía si no hay artículo | No | RF-5, RF-8 |
| `estadoPrestamo(prestamo, hoy)` | Préstamo y fecha `AAAA-MM-DD` | `devuelto`, `retrasado` o `en curso` | Sí | RF-4, RF-8 |
| `tiposConHistorial(articulos, prestamos)` | Catálogo y préstamos | Tipos de los artículos que aparecen en algún préstamo, ordenados alfabéticamente en español | No | RF-3 |
| `articulosConHistorial(articulos, prestamos)` | Catálogo y préstamos | Artículos con al menos un préstamo, ordenados por nombre y, en empate, por código | No | RF-5 |
| `personasConHistorial(prestamos)` | Préstamos | Nombres únicos de personas que aparecen en préstamos, ordenados alfabéticamente en español | No | RF-6 |
| `sugerenciasArticulosHistorial(articulos, prestamos, texto, limite)` | Catálogo, préstamos, texto y límite | Hasta `limite` artículos con historial cuya etiqueta coincide con el texto | No | RF-5 |
| `sugerenciasPersonasHistorial(prestamos, texto, limite)` | Préstamos, texto y límite | Hasta `limite` personas con historial cuyo nombre coincide con el texto | No | RF-6 |
| `hayFiltrosActivos(filtros)` | Objeto de filtros | Verdadero si tipo, estado, artículo o persona tienen un valor no vacío después de normalizar | No | RF-2, RF-11 |
| `filtrarHistorial(prestamos, articulos, filtros, hoy)` | Préstamos, catálogo, filtros y fecha | Préstamos que cumplen todos los filtros activos, sin ordenar | Sí | RF-3, RF-4, RF-5, RF-6, RF-7, RF-10 |
| `ordenarHistorial(prestamos, articulos)` | Préstamos y catálogo | Copia ordenada por fecha de préstamo descendente, nombre de artículo ascendente, persona ascendente y código como desempate estable | No | RF-8 |

Constante compartida: `LIMITE_SUGERENCIAS_HISTORIAL = 8`.

### 3.3 Forma del objeto de filtros

| Campo | Valor neutro | Valores posibles | Origen |
| --- | --- | --- | --- |
| `tipo` | `''` | Cualquier tipo con historial | Select de tipo |
| `estado` | `''` | `en curso`, `retrasado`, `devuelto` | Select de estado |
| `articulo` | `''` | Texto libre o etiqueta completa de una sugerencia | Buscador de artículo |
| `persona` | `''` | Texto libre o nombre de una sugerencia | Buscador de persona |

### 3.4 Movimiento de funciones existentes

- `estadoPrestamo` se traslada desde `js/app.js` a `js/logica.js` sin cambiar su resultado. Se elimina el valor por defecto `hoy || hoyISO()`: todas las llamadas pasan `hoy` de forma explícita. Los usos actuales en Préstamos e Historial se adaptan para pasar `hoyISO()`.
- `etiquetaArticulo` se traslada también a `js/logica.js` porque la usan el filtrado, las sugerencias y la tabla. `js/app.js` la sigue invocando como función global.
- No se mueven `escapar`, `porId`, `buscarArticulo`, `prestamosDe` ni las funciones que dependen del estado global o del DOM.

## 4. Algoritmo del mapa

### 4.1 Mapa de estados

| Estado interno | Texto visible | Clase CSS | Condición |
| --- | --- | --- | --- |
| `devuelto` | Devuelto | `devuelto` | Tiene fecha de devolución |
| `retrasado` | Retrasado | `retrasado` | Sin devolución y fecha prevista anterior a `hoy` |
| `en curso` | En curso | `encurso` | Sin devolución y fecha prevista igual o posterior a `hoy` |

`estadoPrestamo` implementa exactamente ese mapa; el resto de la interfaz reutiliza el mapa `ESTADOS` ya existente para obtener texto y clase.

### 4.2 Pseudocódigo del filtrado

```text
ALGORITMO FiltrarHistorial(prestamos, articulos, filtros, hoy)
  indiceArticulos ← mapa de id de artículo a artículo
  predicados ← mapa vacío

  si filtros.tipo no está vacío:
    predicados["tipo"] ← función(prestamo) {
      articulo ← indiceArticulos[prestamo.articuloId]
      devolver articulo existe y articulo.tipo = filtros.tipo
    }

  si filtros.estado no está vacío:
    predicados["estado"] ← función(prestamo) {
      devolver estadoPrestamo(prestamo, hoy) = filtros.estado
    }

  si filtros.articulo no está vacío:
    predicados["articulo"] ← función(prestamo) {
      articulo ← indiceArticulos[prestamo.articuloId]
      devolver articulo existe y
             normalizar(etiquetaArticulo(articulo)) contiene
             normalizar(filtros.articulo)
    }

  si filtros.persona no está vacío:
    predicados["persona"] ← función(prestamo) {
      devolver normalizar(prestamo.persona) contiene
             normalizar(filtros.persona)
    }

  visibles ← lista vacía
  para cada prestamo en prestamos:
    cumple ← verdadero
    para cada predicado en los valores de predicados:
      si predicado(prestamo) es falso:
        cumple ← falso
        salir del bucle
    si cumple:
      añadir prestamo a visibles

  devolver visibles
FIN
```

Notas del algoritmo:

- El mapa de predicados hace que el orden de activación de los filtros sea irrelevante y que todos se combinen con Y lógico.
- Si un préstamo apunta a un artículo inexistente, se incluye en la vista completa y en los filtros de estado o persona, pero no en los filtros de tipo o artículo. La tabla lo muestra como «Artículo borrado», igual que Préstamos.
- El filtro de artículo compara contra la etiqueta completa «código · nombre», de modo que funciona tanto al escribir parte del código o del nombre como al seleccionar una sugerencia que rellena la etiqueta completa.
- La comparación de tipo y estado es exacta; la de artículo y persona es parcial y normalizada.

### 4.3 Pseudocódigo del orden

```text
ALGORITMO OrdenarHistorial(prestamos, articulos)
  copia ← copia de prestamos
  ordenar copia por:
    1. fechaPrestamo descendente
    2. nombre del artículo ascendente
    3. persona ascendente
    4. código del artículo ascendente, como desempate estable
  devolver copia
FIN
```

### 4.4 Pseudocódigo del pintado

```text
ALGORITMO RenderizarHistorial()
  hoy ← hoyISO()
  filtros ← leer los cuatro controles
  visibles ← OrdenarHistorial(
    FiltrarHistorial(datos.prestamos, datos.articulos, filtros, hoy),
    datos.articulos
  )
  hayHistorial ← datos.prestamos no está vacío

  si no hayHistorial:
    resumen ← vacío
    ocultar tabla
    mostrar mensaje "Todavía no hay préstamos registrados..."
    poner los cuatro filtros en neutro
    deshabilitar los cuatro filtros y el botón de limpiar
    devolver

  habilitar filtros
  resumen ← texto con la cantidad de visibles
  si hayFiltrosActivos(filtros):
    añadir " · filtrado" al resumen

  si visibles está vacío:
    ocultar tabla
    mostrar mensaje "No hay préstamos que coincidan con los filtros."
  si no:
    pintar una fila por préstamo con artículo, persona, fechas y estado
    mostrar tabla
    ocultar mensaje vacío

  botón limpiar ← deshabilitado si no hay filtros activos
FIN
```

## 5. Cómo se pinta en la interfaz

### 5.1 Estructura HTML

La tarjeta del Historial queda organizada así:

| Zona | Elemento | Contenido | RF |
| --- | --- | --- | --- |
| Cabecera | Texto introductorio | Explica que se consultan todos los préstamos mediante filtros | RF-1 |
| Filtros | `#historial-tipo` | Select con «Todos los tipos» y los tipos con historial | RF-3 |
| Filtros | `#historial-estado` | Select con «Todos los estados», «En curso», «Retrasado» y «Devuelto» | RF-4 |
| Filtros | `#historial-articulo` | Campo de búsqueda con `type="search"`, sin `list` y con la X nativa | RF-5 |
| Filtros | `#sugerencias-historial-articulo` | Lista `role="listbox"` bajo el campo, oculta por defecto | RF-5, RF-12 |
| Filtros | `#historial-persona` | Campo de búsqueda con `type="search"`, sin `list` y con la X nativa | RF-6 |
| Filtros | `#sugerencias-historial-persona` | Lista `role="listbox"` bajo el campo, oculta por defecto | RF-6, RF-12 |
| Acciones | `#boton-limpiar-historial` | Botón «Limpiar filtros», deshabilitado cuando no hay filtros activos | RF-11 |
| Resumen | `#historial-resumen` | Número de préstamos y, si procede, « · filtrado» | RF-2 |
| Tabla | `#contenedor-historial` | Tabla con seis columnas | RF-8 |
| Tabla | `#tabla-historial` | Filas generadas por el render | RF-8 |
| Vacío | `#vacio-historial` | Mensaje distinto para «sin historial» y «sin coincidencias» | RF-9, RF-10 |

La tabla tendrá las columnas «Artículo», «Persona», «Prestado el», «Devolución prevista», «Devuelto el» y «Estado». Cada celda llevará su `data-label` para el modo tarjeta en móvil. La celda de artículo mostrará el código y el nombre, con el código en el estilo `.codigo` existente.

Los dos buscadores reutilizan la estructura de Préstamos: un contenedor `.buscador`, el `input` y una `ul.buscador__lista` con `hidden`. Los campos conservan la X nativa de `type="search"` y no llevan atributo `list`, por lo que no aparece la flecha del `datalist`.

Atributos de accesibilidad:

- `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` y `aria-haspopup="listbox"` en cada campo.
- `role="listbox"` y `aria-label` en cada lista.
- `role="option"` y `aria-selected` en cada sugerencia.
- `aria-activedescendant` en el campo cuando una sugerencia está activa.
- Etiquetas visibles con `for` correcto.
- `scope="col"` en las cabeceras de la tabla.

### 5.2 Estilos CSS

- **Reutilización:** `.buscador`, `.buscador__lista`, `.buscador__opcion`, `.buscador__vacio`, `.campo`, `.boton` y `.codigo` se usan sin duplicar.
- **Rejilla de filtros:** `.filtros-historial` con cuatro columnas en escritorio, dos en tablet y una en móvil; `gap` y alineación inferior para que los campos queden a la misma altura.
- **Acciones:** fila `.filtros-historial__acciones` con el botón alineado a la derecha en escritorio y a ancho completo en móvil.
- **Deshabilitados:** estilo para `.boton:disabled`, `input:disabled` y `select:disabled` con opacidad reducida, cursor no permitido y sin efecto hover.
- **Celda de artículo:** `.celda-articulo` con código y nombre; permite partir textos largos y evita desbordamiento horizontal.
- **Temas:** todos los colores salen de las variables existentes (`--superficie`, `--fondo-campo`, `--borde`, `--texto`, `--texto-suave`, `--principal-suave`, `--sombra`), de modo que claro y oscuro funcionan sin reglas adicionales.
- **Móvil:** la tabla sigue el patrón actual de tarjetas con `data-label`; los filtros se apilan y las listas de sugerencias mantienen el ancho del campo.

### 5.3 Estado y controlador en `js/app.js`

Se añade este estado de interfaz y esta regla:

- Un mapa de buscadores con una entrada para Préstamos, otra para el artículo del Historial y otra para la persona del Historial. Cada entrada guarda sus sugerencias visibles, el índice activo y su configuración.
- Ningún estado de filtros se guarda en `localStorage` ni en `sessionStorage`; vive solo en los controles del DOM mientras la sección está abierta.

Controlador genérico de sugerencias:

| Función | Responsabilidad |
| --- | --- |
| `registrarBuscador(config)` | Conecta `input`, `focus`, `blur`, `keydown`, `mousedown` y `click` de un buscador. |
| `abrirSugerencias(clave)` | Calcula las opciones, pinta la lista, actualiza `aria-expanded` y muestra la lista. |
| `cerrarSugerencias(clave)` | Oculta la lista, la vacía, quita `aria-activedescendant` y reinicia el índice. |
| `moverSugerencias(clave, paso)` | Mueve el índice activo con las flechas y hace scroll a la opción visible. |
| `elegirSugerencia(clave, indice)` | Rellena el campo, cierra la lista y ejecuta la acción configurada. |
| `manejarTeclasBuscador(clave, evento)` | Gestiona flechas, Enter y Escape; Escape cierra la lista sin borrar el texto escrito. |
| `manejarClicSugerencias(clave, evento)` | Selecciona la opción pulsada. |
| `evitarPerderFoco(evento)` | Evita que el `blur` cierre la lista antes del clic. |

Configuraciones:

| Buscador | Opciones | Etiqueta | Acción al escribir | Acción al elegir |
| --- | --- | --- | --- | --- |
| Préstamos | Artículos disponibles, máximo 8 | `etiquetaArticulo` | Solo sugerencias | Rellenar el campo |
| Historial · artículo | `sugerenciasArticulosHistorial` | `etiquetaArticulo` | Repintar Historial | Rellenar el campo y repintar |
| Historial · persona | `sugerenciasPersonasHistorial` | Nombre | Repintar Historial | Rellenar el campo y repintar |

Funciones de Historial:

| Función | Responsabilidad | RF |
| --- | --- | --- |
| `rellenarFiltroHistorial()` | Reconstruye las opciones de tipo desde `tiposConHistorial`, conserva la selección si sigue existiendo y vuelve a «Todos los tipos» si desapareció. | RF-3, RF-13 |
| `leerFiltrosHistorial()` | Devuelve el objeto `{ tipo, estado, articulo, persona }` desde los controles. | RF-3 a RF-7 |
| `renderizarHistorial()` | Calcula `hoy`, filtra, ordena, pinta resumen, tabla, estados vacíos y estado habilitado de controles. | RF-1 a RF-13 |
| `limpiarFiltrosHistorial()` | Devuelve los cuatro controles a neutro, cierra las dos listas de sugerencias y repinta. | RF-11 |
| `actualizarBotonLimpiar(filtros)` | Habilita el botón solo si hay algún filtro activo y hay historial. | RF-11 |

### 5.4 Mapa de eventos

| Control o situación | Evento | Efecto | RF |
| --- | --- | --- | --- |
| `#historial-tipo` | `change` | Releer filtros y repintar tabla y resumen | RF-3, RF-7 |
| `#historial-estado` | `change` | Releer filtros y repintar tabla y resumen | RF-4, RF-7 |
| `#historial-articulo` | `input` | Actualizar sugerencias y repintar tabla | RF-5, RF-7 |
| `#historial-articulo` | `focus` | Abrir sugerencias | RF-5, RF-12 |
| `#historial-articulo` | `blur` | Cerrar sugerencias | RF-5, RF-12 |
| `#historial-articulo` | `keydown` | Flechas, Enter y Escape | RF-12 |
| `#sugerencias-historial-articulo` | `mousedown` / `click` | Mantener foco y seleccionar sugerencia | RF-5, RF-12 |
| `#historial-persona` | `input` | Actualizar sugerencias y repintar tabla | RF-6, RF-7 |
| `#historial-persona` | `focus` | Abrir sugerencias | RF-6, RF-12 |
| `#historial-persona` | `blur` | Cerrar sugerencias | RF-6, RF-12 |
| `#historial-persona` | `keydown` | Flechas, Enter y Escape | RF-12 |
| `#sugerencias-historial-persona` | `mousedown` / `click` | Mantener foco y seleccionar sugerencia | RF-6, RF-12 |
| `#boton-limpiar-historial` | `click` | Limpiar los cuatro filtros y repintar | RF-11 |
| Entrada en la pestaña Historial | Cambio de pestaña | Limpiar filtros y repintar | RF-1 |
| Acción «Historial» del Catálogo | `click` | Abrir Historial con el filtro de artículo de ese artículo | RF-1, RF-5, RF-13 |

Sobre el acceso directo del Catálogo: se conserva la funcionalidad existente. Al pulsar «Historial» en un artículo, se abre la pestaña con el resto de filtros en neutro y el buscador de artículo relleno con la etiqueta de ese artículo. Se considera una navegación explícita con intención, no un cambio manual de pestaña; por eso se aplica después del reinicio de RF-1.

### 5.5 Reinicio al cambiar de pestaña y al recargar

- `mostrarPestana` detecta la pestaña activa antes del cambio. Si la nueva pestaña es Historial y la anterior no lo era, llama a `limpiarFiltrosHistorial()` y después pinta.
- Si el usuario vuelve a pulsar la pestaña Historial estando ya en ella, no se considera cambio de pestaña y no se borran los filtros.
- Al recargar, la aplicación arranca en Inicio y los controles del Historial están en su estado neutro del HTML. No se leen filtros de almacenamiento.
- El acceso directo del Catálogo se ejecuta después del reinicio y aplica solo el filtro de artículo.

## 6. Decisiones técnicas y alternativas descartadas

| Decisión | Justificación | Alternativa descartada |
| --- | --- | --- |
| **D-1. Crear `js/logica.js` para la lógica pura** | Permite probar con `node --test` sin DOM, cumple la separación lógica/interfaz y evita duplicar cálculos. | Probar `app.js` con un DOM simulado o copiar funciones dentro del test. Se descarta por complejidad y porque las pruebas dejarían de validar el código real. |
| **D-2. Mover `estadoPrestamo` y `etiquetaArticulo` a `js/logica.js`** | Son funciones puras, las necesitan las pruebas y el Historial; tener una sola definición evita divergencias. | Mantenerlas en `app.js` y duplicarlas en `logica.js`. Se descarta por riesgo de que cambie una y no la otra. |
| **D-3. Controlador genérico de sugerencias para los tres buscadores** | Un solo lugar para teclado, ARIA, scroll, clic y cierre por foco; los tres buscadores se comportan igual. | Duplicar la mecánica de Préstamos para artículo y persona. Se descarta por duplicación y por multiplicar los fallos de accesibilidad. |
| **D-4. Filtros como mapa de predicados combinados con Y** | El resultado no depende del orden de activación, es fácil de leer y de probar, y cubre RF-7. | Encadenar filtros en secuencia. Se descarta porque hace más difícil razonar sobre el orden y las opciones. |
| **D-5. Buscar artículo contra la etiqueta «código · nombre»** | Al elegir una sugerencia el campo se rellena con la etiqueta completa; comparar contra la etiqueta mantiene el resultado y sigue permitiendo buscar por código o nombre parcial. | Comparar solo código o solo nombre. Se descarta porque al seleccionar la etiqueta completa el filtro dejaría de encontrar el artículo. |
| **D-6. Normalizar mayúsculas, tildes de vocales y espacios** | Cumple RF-5 y RF-6 y mejora la búsqueda con nombres como «José» o «Película». La ñ se conserva porque es una letra distinta, no una tilde. | Comparar solo en minúsculas. Se descarta porque no cumple la aclaración de tildes. |
| **D-7. Un único `hoyISO()` por render, pasado a las funciones puras** | Todas las filas y el filtro de estado usan la misma fecha; las pruebas son deterministas y no dependen del reloj. | Que cada función llame a `hoyISO()` por dentro. Se descarta porque una renderización podría cruzar la medianoche y mezclar estados. |
| **D-8. Opciones y sugerencias calculadas desde el historial completo** | Evita que las opciones desaparezcan al combinar filtros y cumple RF-3, RF-5, RF-6 y RF-7. | Calcular las opciones a partir del resultado ya filtrado (facetas dinámicas). Se descarta porque puede dejar al usuario sin opciones para ampliar la búsqueda. |
| **D-9. Sin persistencia de filtros** | Cumple la aclaración de RF-1: al cambiar de pestaña o recargar se vuelve a la vista completa. | Guardar filtros en `localStorage` o `sessionStorage`. Se descarta por decisión explícita de la especificación. |
| **D-10. Distinguir dos estados vacíos** | «Sin historial» y «sin coincidencias» requieren acciones distintas del usuario; cumple RF-9 y RF-10. | Un único mensaje genérico. Se descarta porque no ayuda a corregir los filtros. |
| **D-11. Limitar sugerencias a 8 y usar scroll** | Mantiene la coherencia con Préstamos y la aclaración de la especificación. | Mostrar todas las coincidencias. Se descarta por decisión explícita y para no alargar la lista. |
| **D-12. Conservar el acceso directo del Catálogo** | Evita una regresión: el botón «Historial» de cada artículo sigue llevando a su historial. Es la única excepción funcional a RF-1: se reinician los filtros y después se aplica el artículo solicitado, porque la intención del usuario es concreta. | Eliminar el botón o hacer que abra el historial completo sin filtrar. Se descarta porque empeora la funcionalidad existente. |
| **D-13. Actualizar documentación y `?v=7` en el mismo cambio** | Cumple el principio 2 de la constitución y evita que el navegador use CSS o JS antiguos. | Documentar en un cambio posterior. Se descarta porque la constitución lo prohíbe. |

## 7. Estrategia de pruebas

### 7.1 Pruebas automáticas con `node --test`

Archivo: `tests/historial.test.js`.

- Runner: `node:test`.
- Aserciones: `node:assert/strict`.
- Importación: `require('../js/logica.js')`.
- Sin DOM, sin `localStorage`, sin dependencias externas.
- Fecha fija: `HOY = '2026-12-10'`.
- Fixtures con artículos de varios tipos, artículos con y sin préstamos, nombres duplicados, personas repetidas, tildes, préstamos devueltos, retrasados y en curso.

Casos previstos:

| Bloque | Casos | RF |
| --- | --- | --- |
| Normalización | Mayúsculas, tildes de vocales, conservación de la ñ, espacios iniciales/finales, espacios internos, texto vacío y `null` | RF-5, RF-6 |
| Estado | Devuelto, retrasado, vence hoy, vence mañana, fecha pasada, fecha futura | RF-4, RF-8 |
| Tipos con historial | Solo tipos usados, orden alfabético, sin duplicados, catálogo sin préstamos | RF-3 |
| Artículos con historial | Solo artículos prestados, nombres duplicados, orden por nombre y código | RF-5 |
| Personas con historial | Nombres únicos, orden alfabético, personas repetidas en varios préstamos | RF-6 |
| Sugerencias de artículo | Búsqueda por código, por nombre, por etiqueta completa, con tilde, sin coincidencias, máximo 8 | RF-5 |
| Sugerencias de persona | Búsqueda parcial, con tilde, sin coincidencias, máximo 8, sin duplicados | RF-6 |
| Filtro de tipo | Coincidencia exacta, neutro, tipo sin historial | RF-3 |
| Filtro de estado | Cada estado, neutro, combinación con fechas | RF-4 |
| Filtro de artículo | Código, nombre, etiqueta completa, texto parcial, texto sin coincidencias | RF-5 |
| Filtro de persona | Nombre completo, parte del nombre, mayúsculas y tildes | RF-6 |
| Combinaciones | Tipo + estado, artículo + persona, los cuatro a la vez, orden de activación distinto | RF-7 |
| Resultado vacío | Filtros que no coinciden, texto con solo espacios | RF-7, RF-10 |
| Orden | Fecha descendente, empate por nombre de artículo, empate por persona | RF-8 |
| Filtros activos | Todos neutros, uno activo, solo espacios, todos activos | RF-2, RF-11 |
| No mutación | El array original de préstamos conserva su orden después de filtrar y ordenar | RF-7, RF-8 |

Comandos de verificación:

```text
node --check js/logica.js
node --check js/storage.js
node --check js/app.js
node --test
```

También se puede ejecutar solo el archivo nuevo con `node --test tests/historial.test.js`.

### 7.2 Pruebas manuales en el navegador

Se abre `index.html` directamente y se comprueba:

| RF | Comprobación manual |
| --- | --- |
| RF-1 | La sección muestra todo el historial al entrar; al cambiar de pestaña y volver, los filtros están neutros; al recargar, también. |
| RF-2 | El resumen muestra singular/plural, « · filtrado» cuando corresponde y cero cuando no hay coincidencias. |
| RF-3 | El select de tipo solo lista tipos con historial, ordenados; filtra; vuelve a todos; se deshabilita sin historial. |
| RF-4 | Los cuatro estados funcionan; un préstamo que vence hoy es «En curso»; uno de ayer es «Retrasado». |
| RF-5 | Buscar por código, nombre, etiqueta completa y con tildes; sugerencias de 8 con scroll; clic, teclado, Escape, X y limpieza. |
| RF-6 | Buscar persona por nombre parcial y con tildes; sugerencias únicas y ordenadas; clic y teclado. |
| RF-7 | Combinar los cuatro filtros; el resultado se actualiza al instante; las opciones no desaparecen por combinar. |
| RF-8 | La tabla muestra las seis columnas, el artículo con código y nombre, el orden reciente primero y los estados correctos. |
| RF-9 | Sin préstamos: mensaje específico, filtros y botón deshabilitados, sin resumen distinto de cero. |
| RF-10 | Con filtros sin coincidencias: mensaje específico, filtros conservados y resumen en cero. |
| RF-11 | Borrar un buscador, volver a «Todos» y pulsar «Limpiar filtros»; el botón se deshabilita sin filtros activos. |
| RF-12 | Recorrer sugerencias con flechas, elegir con Enter, cerrar con Escape, avanzar con Tab y comprobar foco visible. |
| RF-13 | Registrar un préstamo, devolverlo y borrar un artículo; al volver al Historial los datos y opciones están actualizados. |

Comprobaciones transversales:

- Tema claro y oscuro.
- Pantalla móvil: filtros apilados, tabla como tarjetas, sin desplazamiento horizontal.
- Nombres y códigos largos; caracteres especiales como `<b>` se muestran literalmente.
- Sin errores en la consola.
- Acceso directo «Historial» desde Catálogo: abre la pestaña con ese artículo filtrado.
- Regresión de Préstamos: búsqueda, sugerencias, alta, validaciones y devolución.
- Regresión de Catálogo: alta, edición, borrado, búsqueda, filtro y botón Historial.
- Regresión de Inicio y tema.
- Limpiar los datos de prueba de `localStorage` al terminar.

### 7.3 Matriz de trazabilidad RF

| RF | Lógica pura | Interfaz y eventos | Prueba automática | Prueba manual |
| --- | --- | --- | --- | --- |
| RF-1 | — | `mostrarPestana`, `limpiarFiltrosHistorial`, HTML inicial | — | Vista inicial, cambio de pestaña, recarga |
| RF-2 | `hayFiltrosActivos` | `renderizarHistorial`, resumen | Sí | Sí |
| RF-3 | `tiposConHistorial`, `filtrarHistorial` | `rellenarFiltroHistorial`, select de tipo | Sí | Sí |
| RF-4 | `estadoPrestamo`, `filtrarHistorial` | Select de estado, columna Estado | Sí | Sí |
| RF-5 | `normalizarTexto`, `coincideTexto`, `etiquetaArticulo`, `articulosConHistorial`, `sugerenciasArticulosHistorial`, `filtrarHistorial` | Buscador de artículo, lista, controlador de sugerencias | Sí | Sí |
| RF-6 | `normalizarTexto`, `coincideTexto`, `personasConHistorial`, `sugerenciasPersonasHistorial`, `filtrarHistorial` | Buscador de persona, lista, controlador de sugerencias | Sí | Sí |
| RF-7 | `filtrarHistorial`, `hayFiltrosActivos` | Eventos de los cuatro filtros | Sí | Sí |
| RF-8 | `ordenarHistorial`, `estadoPrestamo`, `etiquetaArticulo` | Tabla de seis columnas | Sí | Sí |
| RF-9 | — | `renderizarHistorial`, estado vacío | — | Sí |
| RF-10 | `filtrarHistorial` | `renderizarHistorial`, estado vacío | Sí | Sí |
| RF-11 | `hayFiltrosActivos` | `limpiarFiltrosHistorial`, botón y limpieza individual | Sí | Sí |
| RF-12 | — | Controlador de sugerencias, ARIA y foco | — | Sí |
| RF-13 | `tiposConHistorial`, `filtrarHistorial` | `rellenarFiltroHistorial`, `renderizarHistorial`, reinicio de pestaña | Parcial | Sí |

## 8. Orden de implementación

1. **Crear `js/logica.js`** con las funciones puras y la guarda de exportación. Mover `estadoPrestamo` y `etiquetaArticulo` desde `js/app.js`.
2. **Crear `tests/historial.test.js`** y ejecutar `node --test` antes de tocar la interfaz.
3. **Actualizar `index.html`**: nueva estructura de filtros, listas de sugerencias, botón, columna de artículo, carga de `js/logica.js` y versión `?v=7`.
4. **Actualizar `css/styles.css`**: rejilla, acciones, deshabilitados, celda de artículo y responsive.
5. **Refactorizar el controlador de sugerencias** en `js/app.js` y migrar el buscador de Préstamos sin cambiar su comportamiento.
6. **Implementar el Historial** en `js/app.js`: `rellenarFiltroHistorial`, `renderizarHistorial`, `limpiarFiltrosHistorial`, eventos, reinicio de pestaña y acceso directo desde Catálogo.
7. **Actualizar documentación**: `README.md`, `docs/AGENTS.md` y `docs/MEMORY.md`.
8. **Verificar**: `node --check`, `node --test`, prueba manual completa y limpieza de datos de prueba.

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Regresión en el buscador de Préstamos al generalizar el controlador | Migrar con la misma configuración, comparar comportamiento y repetir la prueba manual de búsqueda, selección, teclado y envío. |
| Las listas de sugerencias quedan tapadas por la tabla o la tarjeta | Reutilizar el `z-index` y el posicionamiento absoluto de Préstamos; comprobar en escritorio y móvil. |
| Desbordamiento horizontal con códigos o nombres largos | `.celda-articulo` con corte de texto y `min-width: 0`; comprobar en móvil. |
| El reinicio de pestaña borra el filtro del acceso directo del Catálogo | Aplicar el filtro de artículo después de `mostrarPestana('historial')` y volver a pintar. |
| El botón «Limpiar filtros» queda activo sin filtros | Calcular su estado con `hayFiltrosActivos` después de cada cambio y en cada render. |
| Una fecha distinta entre filas al cruzar la medianoche | Obtener `hoyISO()` una sola vez por render y pasarlo a todas las funciones. |
| Las pruebas de Node intentan cargar código con DOM | Mantener `js/logica.js` sin acceso a DOM y sin dependencias de `app.js`. |
| La documentación queda desactualizada | Incluir README, AGENTS y MEMORY en el mismo cambio y revisar `?v=7`. |

## 10. Documentación y cierre

- `README.md`: describir el Historial con los cuatro filtros, la vista completa inicial, el botón «Limpiar filtros», el reinicio al cambiar de pestaña y la versión `?v=7`.
- `docs/AGENTS.md`: añadir `js/logica.js` y `tests/` a la estructura, documentar `node --test` y actualizar la versión anti-caché.
- `docs/MEMORY.md`: anotar el estado del Historial, la separación de lógica pura, el reinicio de filtros y el controlador de sugerencias; recortar entradas obsoletas para no superar ~50 líneas.
- Cierre: todos los RF verificados, pruebas automáticas en verde, prueba manual anotada, sin errores de consola, sin desbordamiento, datos de prueba eliminados y documentación actualizada.

## 11. Fuera de alcance

Se mantiene lo indicado en la especificación: sin filtros por fechas, sin ordenación por columnas, sin paginación, sin exportación, sin edición de préstamos desde el Historial, sin persistencia de filtros, sin cambios en los buscadores de Préstamos o Catálogo, sin nuevos tipos o estados y sin estadísticas.
