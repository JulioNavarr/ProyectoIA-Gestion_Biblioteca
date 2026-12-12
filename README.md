# Gestor de préstamos de la biblioteca

Aplicación estática para gestionar el material y los préstamos del instituto.

## Cómo usarla

Abre **`index.html`** con doble clic. No hay que instalar nada, levantar servidores ni crear una base de datos. Los datos se guardan en el `localStorage` del navegador, en la clave `biblioteca-prestamos`.

> Si borras los datos del navegador, la información guardada desaparece.

## Estructura de archivos

```
index.html          Estructura de las cuatro pestañas y los formularios
css/styles.css      Diseño adaptable (en móvil las tablas se ven como tarjetas)
js/storage.js       Lectura y escritura en localStorage
js/logica.js        Funciones puras: normalización, filtros, estados, orden y CSV
js/app.js           Estado de la aplicación y lógica de los botones
tests/              Pruebas automáticas de la lógica (`node --test`)
docs/               Memoria y constitución del proyecto
```

No se usan módulos de JavaScript (`type="module"`) porque algunos navegadores los bloquean cuando la página se abre directamente desde el disco. CSS y JS se cargan con `?v=11`; si se editan, hay que subir esa versión para evitar que el navegador use copias antiguas.

La lógica pura de `js/logica.js` se puede probar sin navegador con `node --test` (requiere Node 18 o superior).

## Funcionalidades

- **Inicio:** resumen de artículos totales, disponibles, prestados y préstamos retrasados, con listas separadas de «Préstamos retrasados» y «Vencen pronto». Esta última muestra cuánto queda («hoy», «mañana» o «en N días»).
- **Catálogo:** alta, edición y borrado de artículos (código, nombre y tipo) y listado con búsqueda por nombre o código y filtro por tipo. Cada artículo muestra su estado. La edición se hace en un modal con el código de solo lectura; el borrado pide confirmación con un modal propio y elimina también los préstamos del artículo. La acción «Historial» de una fila cambia a la pestaña Historial, limpia los filtros y aplica el buscador con la etiqueta completa del artículo («código · nombre»); si el artículo no tiene registros, muestra «Este artículo no tiene registros en el historial».
- **Exportar e importar CSV:** «Exportar CSV» descarga todo el catálogo (ignora búsqueda y filtro) en `catalogo-AAAA-MM-DD.csv`; «Importar CSV» lee un archivo, valida las filas, evita duplicados y añade los artículos válidos tras mostrar un resumen y pedir confirmación. Los artículos y préstamos existentes no se modifican.
- **Préstamos:** se busca el artículo disponible por nombre o código, se elige una sugerencia, la persona y la fecha prevista de devolución. Desde la tabla de préstamos activos se registra la devolución. Los préstamos activos que vencen hoy o en los próximos 3 días llevan la etiqueta «Vence pronto»; los retrasados mantienen la suya y no aparecen en ese aviso.
- **Historial:** todos los préstamos, del más reciente al más antiguo, con estado «En curso», «Retrasado» o «Devuelto». Se pueden combinar cuatro filtros: tipo de artículo, estado, artículo (buscador con sugerencias) y persona (buscador con sugerencias). «Limpiar filtros» los reinicia y, al cambiar de pestaña o recargar, el Historial vuelve a mostrarlo todo. Los filtros no se guardan.
- **Tema claro/oscuro:** el botón de la cabecera cambia el tema y recuerda la preferencia.

## Importar y exportar el catálogo en CSV

El CSV del catálogo usa **UTF-8 con BOM**, separador **punto y coma (`;`)**, finales de línea **CRLF** y una cabecera exacta:

```csv
Código;Nombre;Tipo
LIB-001;Don Quijote;Libro
DVD-001;Matrix;DVD
```

- **Exportar:** descarga siempre todo el catálogo, aunque haya una búsqueda o un filtro activos, en un archivo llamado `catalogo-AAAA-MM-DD.csv` (fecha local). Las filas siguen el mismo orden por nombre que muestra la tabla del Catálogo. Si el catálogo está vacío, el archivo contiene solo la cabecera. Los valores con `;`, comillas o saltos de línea se entrecomillan, y los que empiezan por `=`, `+`, `-` o `@` llevan un apóstrofo inicial para que una hoja de cálculo no los interprete como fórmulas; al importar, ese apóstrofo inicial se retira del valor.
- **Importar:** el archivo se reconoce por su contenido, no por la extensión. Se admiten UTF-8 con o sin BOM y finales CRLF, LF o CR. La cabecera debe ser exactamente `Código;Nombre;Tipo`, en ese orden. Se ignoran las líneas vacías y las cabeceras repetidas.
- **Validación:** cada fila debe tener tres campos; el código y el nombre son obligatorios (máximo 20 y 80 caracteres) y el tipo debe ser exactamente `Libro`, `Revista`, `DVD`, `Ordenador`, `Juego` u `Otro`. Las filas inválidas se rechazan sin impedir la carga de las válidas.
- **Duplicados:** se omiten las filas cuyo código ya exista en el catálogo (sin distinguir mayúsculas) o se repita en el archivo; se conserva la primera aparición válida. Los artículos existentes no se modifican.
- **Confirmación:** antes de aplicar se muestra un resumen con los artículos que se importarán, los omitidos por duplicado y los rechazados. Si no hay ningún artículo importable, no se ofrece confirmar. El guardado es atómico: si falla, no se añade nada y se informa del error.
- **Resultado:** al confirmar, los artículos se añaden al catálogo, se limpian la búsqueda y el filtro por tipo y la interfaz se actualiza sin recargar. Los artículos importados persisten en `localStorage` como los creados a mano.

## Tema claro y oscuro

El botón de la cabecera alterna entre tema claro y oscuro. La preferencia se guarda en la clave `biblioteca-tema`, separada de los datos de la biblioteca, y se aplica antes de pintar la página para evitar un destello del tema claro. Si no hay preferencia guardada o el valor no es válido, se usa el tema claro.

## Modelo de datos

```js
{
  articulos: [
    { id: "id-...", codigo: "LIB-001", nombre: "Don Quijote", tipo: "Libro", estado: "disponible" }
  ],
  prestamos: [
    {
      id: "id-...",
      articuloId: "id-...",
      persona: "Ana García",
      fechaPrestamo: "2026-11-19",
      fechaPrevista: "2026-11-26",
      fechaDevolucion: null
    }
  ]
}
```

El estado del artículo se calcula a partir de los préstamos: se pone a `prestado` al prestarlo y a `disponible` al devolverlo. No se edita a mano para evitar que el catálogo y el historial se desincronicen.
