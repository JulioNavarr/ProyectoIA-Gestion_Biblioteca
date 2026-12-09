# Gestor de préstamos de la biblioteca

Aplicación estática para gestionar el material y los préstamos del instituto.

## Cómo usarla

Abre **`index.html`** con doble clic. No hay que instalar nada, levantar servidores ni crear una base de datos. Los datos se guardan en el `localStorage` del navegador, en la clave `biblioteca-prestamos`.

> Si borras los datos del navegador, la información guardada desaparece.

## Estructura de archivos

```
index.html          Estructura de las cuatro pestañas y los formularios
css/styles.css      Diseño responsive (en móvil las tablas se ven como tarjetas)
js/storage.js       Lectura y escritura en localStorage
js/app.js           Estado de la aplicación y lógica de los botones
docs/               Memoria del proyecto
```

No se usan módulos de JavaScript (`type="module"`) porque algunos navegadores los bloquean cuando la página se abre directamente desde el disco. CSS y JS se cargan con `?v=3`; si se editan, hay que subir esa versión para evitar que el navegador use copias antiguas.

## Funcionalidades

- **Inicio:** resumen de artículos totales, disponibles, prestados y préstamos retrasados, con listas separadas de «Préstamos retrasados» y «Vencen pronto». Esta última muestra cuánto queda («hoy», «mañana» o «en N días»).
- **Catálogo:** alta, edición y borrado de artículos (código, nombre y tipo) y listado con búsqueda por nombre o código y filtro por tipo. Cada artículo muestra su estado.
- **Préstamos:** se elige un artículo disponible, la persona y la fecha prevista de devolución. Desde la tabla de préstamos activos se registra la devolución. Los préstamos activos que vencen hoy o en los próximos 3 días llevan la etiqueta «Vence pronto»; los retrasados mantienen la suya y no aparecen en ese aviso.
- **Historial:** préstamos de cada artículo, con estado «En curso», «Retrasado» o «Devuelto».
- **Tema claro/oscuro:** el botón de la cabecera cambia el tema y recuerda la preferencia.

El botón **Cargar ejemplos** añade cuatro artículos de prueba al catálogo.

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
