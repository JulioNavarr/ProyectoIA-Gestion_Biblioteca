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
js/logica.js        Funciones puras: normalización, filtros, estados y orden
js/app.js           Estado de la aplicación y lógica de los botones
tests/              Pruebas automáticas de la lógica (`node --test`)
docs/               Memoria y constitución del proyecto
```

No se usan módulos de JavaScript (`type="module"`) porque algunos navegadores los bloquean cuando la página se abre directamente desde el disco. CSS y JS se cargan con `?v=10`; si se editan, hay que subir esa versión para evitar que el navegador use copias antiguas.

La lógica pura de `js/logica.js` se puede probar sin navegador con `node --test` (requiere Node 18 o superior).

## Funcionalidades

- **Inicio:** resumen de artículos totales, disponibles, prestados y préstamos retrasados, con listas separadas de «Préstamos retrasados» y «Vencen pronto». Esta última muestra cuánto queda («hoy», «mañana» o «en N días»).
- **Catálogo:** alta, edición y borrado de artículos (código, nombre y tipo) y listado con búsqueda por nombre o código y filtro por tipo. Cada artículo muestra su estado. La edición se hace en un modal con el código de solo lectura; el borrado pide confirmación con un modal propio y elimina también los préstamos del artículo. La acción «Historial» de una fila cambia a la pestaña Historial, limpia los filtros y aplica el buscador con la etiqueta completa del artículo («código · nombre»); si el artículo no tiene registros, muestra «Este artículo no tiene registros en el historial».
- **Préstamos:** se busca el artículo disponible por nombre o código, se elige una sugerencia, la persona y la fecha prevista de devolución. Desde la tabla de préstamos activos se registra la devolución. Los préstamos activos que vencen hoy o en los próximos 3 días llevan la etiqueta «Vence pronto»; los retrasados mantienen la suya y no aparecen en ese aviso.
- **Historial:** todos los préstamos, del más reciente al más antiguo, con estado «En curso», «Retrasado» o «Devuelto». Se pueden combinar cuatro filtros: tipo de artículo, estado, artículo (buscador con sugerencias) y persona (buscador con sugerencias). «Limpiar filtros» los reinicia y, al cambiar de pestaña o recargar, el Historial vuelve a mostrarlo todo. Los filtros no se guardan.
- **Tema claro/oscuro:** el botón de la cabecera cambia el tema y recuerda la preferencia.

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
