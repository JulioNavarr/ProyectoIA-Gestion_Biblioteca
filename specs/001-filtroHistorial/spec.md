# Especificación 001 — Filtros del Historial

| Campo | Valor |
| --- | --- |
| Identificador | 001-filtroHistorial |
| Versión | 1.1 |
| Fecha | 10 de diciembre de 2026 |
| Estado | Cerrada, lista para planificación |

## 1. Contexto y objetivo

Hoy la sección Historial obliga a elegir un único artículo en un desplegable y muestra solo los préstamos de ese artículo. Esa forma de consultar impide responder preguntas transversales como «¿qué préstamos están retrasados?», «¿qué se ha prestado de tipo Juego?» o «¿qué ha pedido una persona concreta?».

El objetivo es sustituir el desplegable por cuatro filtros combinables —tipo, estado, artículo y persona— y mostrar el historial completo por defecto. La consulta debe seguir siendo inmediata, comprensible y coherente con el buscador que ya existe en Préstamos.

El resultado esperado es que cualquier persona que gestione la biblioteca pueda acotar el historial sin conocer previamente qué artículo busca, combinando filtros y viendo el resultado actualizado al instante.

## 2. Usuarios

- **Bibliotecario/a:** persona que registra préstamos y devoluciones y necesita consultar el historial para resolver dudas, reclamar devoluciones o comprobar el uso de un material.
- **Persona responsable de la biblioteca:** consulta el historial para elaborar informes sencillos o revisar la actividad, sin necesidad de modificar datos.

Ambos perfiles usan la misma interfaz y no requieren conocimientos técnicos.

## 3. Historias de usuario

- **HU-1 — Ver todo el historial.** Como bibliotecario/a, quiero ver todos los préstamos al entrar en Historial, para tener una visión general sin tener que elegir un artículo.
- **HU-2 — Filtrar por tipo.** Como bibliotecario/a, quiero limitar el historial a un tipo de artículo, para revisar el uso de libros, revistas, DVD, ordenadores, juegos u otros materiales.
- **HU-3 — Filtrar por estado.** Como bibliotecario/a, quiero ver solo los préstamos en curso, retrasados o devueltos, para priorizar reclamaciones o comprobar devoluciones.
- **HU-4 — Buscar por artículo.** Como bibliotecario/a, quiero escribir parte del nombre o del código de un artículo y ver sus préstamos, para localizarlo sin recorrer una lista larga.
- **HU-5 — Buscar por persona.** Como bibliotecario/a, quiero escribir parte del nombre de una persona y ver qué se le ha prestado, para atender consultas concretas.
- **HU-6 — Combinar filtros.** Como bibliotecario/a, quiero usar varios filtros a la vez, para acotar el historial con precisión.
- **HU-7 — Entender los resultados vacíos.** Como bibliotecario/a, quiero saber si no hay historial o si son los filtros los que no encuentran coincidencias, para corregir la búsqueda sin dudar de los datos.
- **HU-8 — Consultar con teclado.** Como bibliotecario/a, quiero recorrer las sugerencias y los filtros con el teclado, para trabajar con rapidez y sin depender del ratón.
- **HU-9 — Restablecer los filtros.** Como bibliotecario/a, quiero limpiar todos los filtros de una vez, para volver rápidamente a la vista completa del historial.

## 4. Requisitos funcionales

### RF-1 — Vista inicial con todo el historial

Al abrir la sección Historial, la tabla debe mostrar todos los préstamos registrados, sin exigir la selección previa de un artículo.

**Criterios de aceptación**

- *Ubicuo:* El sistema debe mostrar todos los préstamos registrados al abrir la sección Historial.
- *Ubicuo:* El sistema debe presentar los cuatro filtros en su valor neutro cuando no hay ningún filtro aplicado.
- *Estado:* Mientras no haya ningún filtro activo, el sistema debe mostrar el historial completo.
- *Evento:* Cuando el usuario cambie de pestaña dentro de la aplicación o recargue la página, el sistema debe restablecer los cuatro filtros a su valor neutro y mostrar todo el historial al volver a la sección.
- *Ubicuo:* El sistema no debe recordar los filtros de una visita anterior.
- *Ubicuo:* El texto introductorio de la sección debe describir la consulta mediante filtros y no la consulta de un único artículo.

### RF-2 — Resumen de resultados

La sección debe indicar cuántos préstamos se están mostrando y si el resultado está acotado por filtros.

**Criterios de aceptación**

- *Ubicuo:* El sistema debe mostrar el número de préstamos que cumplen los filtros activos, usando singular o plural según corresponda.
- *Ubicuo:* El sistema debe limitar el resumen al número de préstamos y a la indicación de que el resultado está filtrado, sin enumerar los filtros activos.
- *Evento:* Cuando cambie cualquier filtro, el sistema debe actualizar el resumen junto con la tabla.
- *Estado:* Mientras haya algún filtro activo, el sistema debe indicar que el resultado está filtrado.
- *No deseado:* Si no hay resultados, el sistema debe mostrar un resumen que indique que se están mostrando cero préstamos.

### RF-3 — Filtro por tipo

El filtro de tipo debe permitir limitar el historial a los artículos de un tipo concreto.

**Criterios de aceptación**

- *Ubicuo:* El filtro de tipo debe ofrecer la opción «Todos los tipos» y, además, únicamente los tipos que tengan al menos un préstamo en el historial.
- *Ubicuo:* El sistema debe ordenar las opciones de tipo alfabéticamente en español.
- *Evento:* Cuando el usuario seleccione un tipo, el sistema debe mostrar únicamente los préstamos de artículos de ese tipo.
- *Evento:* Cuando el usuario vuelva a seleccionar «Todos los tipos», el sistema debe dejar de aplicar el filtro de tipo.
- *Estado:* Mientras no exista ningún préstamo registrado, el filtro de tipo debe mostrar solo «Todos los tipos» y permanecer deshabilitado.
- *No deseado:* Si un tipo deja de tener préstamos por un cambio en los datos, el sistema debe retirarlo de las opciones y, si estaba seleccionado, volver a «Todos los tipos».

### RF-4 — Filtro por estado del préstamo

El filtro de estado debe permitir limitar el historial según la situación actual de cada préstamo.

**Criterios de aceptación**

- *Ubicuo:* El filtro de estado debe ofrecer las opciones «Todos los estados», «En curso», «Retrasado» y «Devuelto».
- *Ubicuo:* El sistema debe considerar «En curso» todo préstamo sin fecha de devolución cuya fecha prevista sea hoy o posterior.
- *Ubicuo:* El sistema debe considerar «Retrasado» todo préstamo sin fecha de devolución cuya fecha prevista sea anterior a hoy.
- *Ubicuo:* El sistema debe considerar «Devuelto» todo préstamo con fecha de devolución registrada.
- *Evento:* Cuando el usuario seleccione un estado, el sistema debe mostrar únicamente los préstamos que se encuentren en ese estado.
- *Evento:* Cuando el usuario vuelva a seleccionar «Todos los estados», el sistema debe dejar de aplicar el filtro de estado.
- *Estado:* Mientras no exista ningún préstamo registrado, el filtro de estado debe mostrar solo «Todos los estados» y permanecer deshabilitado.

### RF-5 — Buscador de artículo

El filtro de artículo debe ser un buscador con sugerencias, con el mismo aspecto y comportamiento que el buscador de artículo de Préstamos.

**Criterios de aceptación**

- *Ubicuo:* El buscador de artículo debe mostrar una lista de sugerencias bajo el campo, alineada y con el mismo ancho que el campo, usando el mismo estilo visual que el buscador de Préstamos.
- *Ubicuo:* El buscador de artículo debe conservar la X para borrar el contenido y no debe mostrar la flecha desplegable nativa.
- *Evento:* Cuando el usuario escriba en el buscador, el sistema debe filtrar la tabla por coincidencia parcial en el código o en el nombre del artículo, sin distinguir mayúsculas de minúsculas ni tildes.
- *Evento:* Cuando el usuario escriba en el buscador, el sistema debe mostrar hasta ocho sugerencias de artículos cuyo código o nombre coincida con el texto.
- *Ubicuo:* El sistema debe sugerir únicamente artículos que tengan al menos un préstamo en el historial.
- *Ubicuo:* Cada sugerencia debe mostrar el código y el nombre del artículo para distinguir artículos con el mismo nombre.
- *Evento:* Cuando el usuario seleccione una sugerencia con el ratón o con el teclado, el sistema debe rellenar el campo con la etiqueta completa del artículo y aplicar el filtro correspondiente.
- *Evento:* Cuando el usuario borre el contenido del buscador, el sistema debe dejar de aplicar el filtro de artículo.
- *Estado:* Mientras el buscador esté vacío, el sistema no debe aplicar ningún filtro de artículo.
- *No deseado:* Si el texto no coincide con ningún artículo, el sistema debe mostrar el aviso «No hay artículos que coincidan» en la lista de sugerencias y la tabla debe reflejar que no hay resultados.
- *No deseado:* Si no existe ningún préstamo registrado, el buscador de artículo debe permanecer deshabilitado.

### RF-6 — Buscador de persona

El filtro de persona debe ser un buscador con sugerencias, con el mismo aspecto y comportamiento que el buscador de artículo.

**Criterios de aceptación**

- *Ubicuo:* El buscador de persona debe mostrar una lista de sugerencias bajo el campo, alineada y con el mismo ancho que el campo, usando el mismo estilo visual que el buscador de Préstamos.
- *Ubicuo:* El buscador de persona debe conservar la X para borrar el contenido y no debe mostrar la flecha desplegable nativa.
- *Evento:* Cuando el usuario escriba en el buscador, el sistema debe filtrar la tabla por coincidencia parcial en el nombre de la persona, sin distinguir mayúsculas de minúsculas ni tildes.
- *Evento:* Cuando el usuario escriba en el buscador, el sistema debe mostrar hasta ocho sugerencias de personas cuyo nombre coincida con el texto.
- *Ubicuo:* El sistema debe sugerir únicamente personas que aparezcan en al menos un préstamo del historial, sin repetir nombres idénticos.
- *Ubicuo:* El sistema debe ordenar las sugerencias de personas alfabéticamente en español.
- *Evento:* Cuando el usuario seleccione una sugerencia con el ratón o con el teclado, el sistema debe rellenar el campo con el nombre de la persona y aplicar el filtro correspondiente.
- *Evento:* Cuando el usuario borre el contenido del buscador, el sistema debe dejar de aplicar el filtro de persona.
- *Estado:* Mientras el buscador esté vacío, el sistema no debe aplicar ningún filtro de persona.
- *No deseado:* Si el texto no coincide con ninguna persona, el sistema debe mostrar el aviso «No hay personas que coincidan» en la lista de sugerencias y la tabla debe reflejar que no hay resultados.
- *No deseado:* Si no existe ningún préstamo registrado, el buscador de persona debe permanecer deshabilitado.

### RF-7 — Combinación de filtros

Los cuatro filtros deben poder usarse a la vez y aplicarse de forma conjunta.

**Criterios de aceptación**

- *Ubicuo:* El sistema debe aplicar simultáneamente todos los filtros activos, de modo que solo se muestren los préstamos que cumplan todos ellos.
- *Ubicuo:* El orden en que se activen los filtros no debe alterar el resultado.
- *Ubicuo:* Las opciones de tipo y las sugerencias de artículo y persona deben calcularse a partir del historial completo, sin reducirse por los demás filtros activos.
- *Evento:* Cuando el usuario cambie un filtro, el sistema debe recalcular la tabla y el resumen de inmediato, sin recargar la página ni exigir pulsar un botón de aplicar.
- *No deseado:* Si la combinación de filtros no produce resultados, el sistema debe mostrar el estado vacío descrito en RF-10 y conservar los filtros elegidos.

### RF-8 — Tabla de resultados

La tabla debe permitir identificar el artículo de cada préstamo y mantener la información que ya ofrece el historial.

**Criterios de aceptación**

- *Ubicuo:* La tabla debe mostrar las columnas «Artículo», «Persona», «Prestado el», «Devolución prevista», «Devuelto el» y «Estado».
- *Ubicuo:* La columna «Artículo» debe mostrar el código y el nombre del artículo.
- *Ubicuo:* La tabla debe ordenar los préstamos del más reciente al más antiguo según la fecha de préstamo.
- *Ubicuo:* En caso de empate en la fecha de préstamo, el sistema debe ordenar por nombre de artículo y, después, por nombre de persona, ambos en orden alfabético.
- *Ubicuo:* La columna «Estado» debe mostrar «En curso», «Retrasado» o «Devuelto», calculado con la fecha actual.
- *Ubicuo:* Las fechas deben mostrarse con el mismo formato que en el resto de la aplicación.

### RF-9 — Estado vacío sin historial

Cuando todavía no exista ningún préstamo, la sección debe explicar la situación sin ofrecer filtros que no pueden producir resultados.

**Criterios de aceptación**

- *No deseado:* Si no existe ningún préstamo registrado, el sistema debe ocultar la tabla y mostrar un mensaje que indique que todavía no hay préstamos y que aparecerán cuando se registren.
- *No deseado:* Si no existe ningún préstamo registrado, el sistema debe mostrar los cuatro filtros en su valor neutro y deshabilitados.
- *No deseado:* Si no existe ningún préstamo registrado, el sistema no debe mostrar un resumen de resultados con un valor distinto de cero.

### RF-10 — Estado vacío por filtros sin coincidencias

Cuando los filtros no encuentren préstamos, la sección debe distinguirlo de la ausencia total de historial.

**Criterios de aceptación**

- *No deseado:* Si los filtros activos no producen resultados, el sistema debe ocultar la tabla y mostrar el mensaje «No hay préstamos que coincidan con los filtros».
- *No deseado:* Si los filtros activos no producen resultados, el sistema debe conservar los valores elegidos para que el usuario pueda corregirlos.
- *No deseado:* Si los filtros activos no producen resultados, el sistema debe mostrar cero préstamos en el resumen.

### RF-11 — Quitar filtros y limpiar todo

Cada filtro debe poder retirarse de forma individual y debe existir una acción para restablecerlos todos a la vez.

**Criterios de aceptación**

- *Evento:* Cuando el usuario borre el texto de un buscador, el sistema debe retirar ese filtro y actualizar la tabla.
- *Evento:* Cuando el usuario seleccione la opción neutra de tipo o estado, el sistema debe retirar ese filtro y actualizar la tabla.
- *Ubicuo:* La sección debe mostrar un botón «Limpiar filtros» junto a los controles de filtrado.
- *Evento:* Cuando el usuario pulse «Limpiar filtros», el sistema debe devolver los cuatro filtros a su valor neutro y mostrar todo el historial.
- *Estado:* Mientras no haya ningún filtro activo, el botón «Limpiar filtros» debe permanecer deshabilitado.
- *Ubicuo:* El sistema no debe exigir confirmación para cambiar o retirar un filtro.
- *Ubicuo:* El sistema no debe modificar ni borrar ningún dato del historial al cambiar los filtros.

### RF-12 — Navegación con teclado y accesibilidad

Los filtros y sus sugerencias deben poder usarse sin ratón y ser comprensibles para lectores de pantalla.

**Criterios de aceptación**

- *Ubicuo:* Cada filtro debe tener una etiqueta visible que identifique su propósito.
- *Evento:* Cuando el usuario pulse la flecha abajo o la flecha arriba en un buscador, el sistema debe mover la sugerencia activa.
- *Evento:* Cuando el usuario pulse Enter con una sugerencia activa, el sistema debe seleccionarla y aplicarla.
- *Evento:* Cuando el usuario pulse Escape, el sistema debe cerrar la lista de sugerencias sin borrar el texto escrito.
- *Evento:* Cuando el usuario pulse Tab, el sistema debe permitir avanzar al siguiente control sin quedar atrapado en la lista de sugerencias.
- *Ubicuo:* El foco visible debe distinguirse en todos los filtros, sugerencias y en el botón «Limpiar filtros».
- *Ubicuo:* El sistema debe anunciar a las tecnologías de apoyo el estado desplegado o cerrado de cada lista de sugerencias.

### RF-13 — Actualización tras cambios en los datos

Los filtros y la tabla deben reflejar los cambios de préstamos, devoluciones y artículos sin quedar desactualizados.

**Criterios de aceptación**

- *Evento:* Cuando se registre un préstamo, se registre una devolución o se borre un artículo, el sistema debe reflejar el cambio la próxima vez que se muestre la sección Historial.
- *No deseado:* Si el valor seleccionado en un filtro deja de existir por un cambio en los datos, el sistema debe volver ese filtro a su valor neutro.
- *Estado:* Mientras la sección Historial esté visible, los estados «En curso» y «Retrasado» deben calcularse con la fecha actual cada vez que se actualice la tabla.

## 5. Requisitos no funcionales

- **RNF-1 — Coherencia visual.** Los cuatro filtros y sus sugerencias deben integrarse con el diseño existente, con los mismos colores, radios, bordes, sombras y tipografía que el resto de la aplicación, en tema claro y oscuro.
- **RNF-2 — Adaptabilidad móvil.** Los filtros deben apilarse de forma legible en pantallas pequeñas y la tabla debe adaptarse sin provocar desplazamiento horizontal.
- **RNF-3 — Rapidez percibida.** Cada cambio de filtro debe reflejarse de inmediato, sin recargas ni esperas perceptibles para un historial de tamaño habitual.
- **RNF-4 — Accesibilidad.** La sección debe ser usable con teclado, mantener el foco visible y ofrecer etiquetas y mensajes comprensibles.
- **RNF-5 — Privacidad.** La consulta del historial no debe enviar datos a servicios externos ni solicitar información adicional a la ya registrada.
- **RNF-6 — Seguridad de la presentación.** Todo texto introducido por el usuario debe mostrarse de forma segura, sin interpretarse como contenido de la página.
- **RNF-7 — Idioma.** Etiquetas, opciones, mensajes, resumen y estados vacíos deben estar en español.
- **RNF-8 — Sin regresiones.** Catálogo, Préstamos, devoluciones, Inicio, tema claro/oscuro y navegación deben seguir funcionando igual.
- **RNF-9 — Sin servicios externos.** La funcionalidad debe seguir operando en el uso habitual de la aplicación, sin conexión a servicios de terceros.

## 6. Casos límite

- **Historial vacío:** no hay ningún préstamo; se aplica RF-9.
- **Filtros sin coincidencias:** hay historial, pero la combinación elegida no devuelve préstamos; se aplica RF-10.
- **Un único resultado:** el resumen usa el singular y la tabla muestra una sola fila.
- **Artículos con el mismo nombre:** las sugerencias muestran el código para distinguirlos y la búsqueda puede devolver ambos.
- **Personas con el mismo nombre:** las sugerencias muestran el nombre una sola vez y el filtro devuelve todos sus préstamos.
- **Texto con solo espacios:** se considera campo vacío y no aplica filtro.
- **Mayúsculas y minúsculas:** la búsqueda no distingue entre ellas.
- **Tildes:** la búsqueda no distingue tildes; «pelicula» encuentra «Película» y «Jose» encuentra «José».
- **Cambio de pestaña o recarga:** los filtros vuelven a su valor neutro y se muestra todo el historial.
- **Filtros activos y botón de limpiar:** el botón está habilitado y, al pulsarlo, la tabla vuelve a mostrar todo el historial.
- **Nombres o códigos muy largos:** se muestran completos sin romper la alineación ni provocar desbordamiento horizontal.
- **Caracteres especiales:** se muestran literalmente y no alteran la página.
- **Más de ocho coincidencias:** la lista muestra ocho sugerencias y permite seguir acotando al escribir.
- **Préstamo que vence hoy:** se considera «En curso»; pasa a «Retrasado» al día siguiente.
- **Cambio de día con la sección abierta:** los estados se recalculan con la fecha actual en la siguiente actualización de la tabla.
- **Borrado de un artículo:** sus préstamos desaparecen del historial y de las opciones de los filtros, conforme al comportamiento actual.
- **Tipo o persona sin historial:** no aparece como opción ni como sugerencia.
- **Pocos tipos disponibles:** si solo existe un tipo con historial, se muestra igualmente junto a «Todos los tipos».

## 7. Fuera de alcance

- Filtrar por rango de fechas, por duración del préstamo o por días de retraso.
- Ordenar la tabla pulsando las cabeceras.
- Paginar los resultados.
- Exportar, imprimir o generar informes del historial.
- Editar o borrar préstamos desde el historial.
- Recordar los filtros entre recargas, sesiones o cambios de pestaña; los filtros se reinician al volver a la sección.
- Cambiar el buscador de Préstamos, el buscador del Catálogo o el filtro por tipo del Catálogo.
- Añadir nuevos tipos de artículo o nuevos estados de préstamo.
- Mostrar el aviso «Vence pronto» como opción del filtro de estado.
- Estadísticas, gráficos o contadores agregados por tipo o persona.

## 8. Criterios de finalización

- [ ] Todos los requisitos funcionales RF-1 a RF-13 están implementados y verificados.
- [ ] La sección Historial muestra todo el historial al entrar, sin elegir artículo.
- [ ] Los filtros de tipo, estado, artículo y persona funcionan por separado y combinados.
- [ ] Los buscadores de artículo y persona tienen el mismo aspecto y comportamiento que el de Préstamos, incluida la X, la ausencia de flecha nativa y la navegación por teclado.
- [ ] Las opciones y sugerencias se limitan a lo que tiene historial y no superan las ocho sugerencias.
- [ ] Las búsquedas ignoran mayúsculas, minúsculas y tildes.
- [ ] El botón «Limpiar filtros» restablece los cuatro filtros y está deshabilitado cuando no hay ninguno activo.
- [ ] Al cambiar de pestaña o recargar, los filtros vuelven a su valor neutro y se muestra todo el historial.
- [ ] Los estados vacíos distinguen «sin historial» de «sin coincidencias».
- [ ] La tabla incluye la columna Artículo y ordena del más reciente al más antiguo.
- [ ] La sección funciona en tema claro y oscuro y en pantalla móvil sin desbordamiento horizontal.
- [ ] No hay errores en la consola del navegador.
- [ ] Se ha realizado una prueba manual de: vista inicial, cada filtro, combinaciones, botón «Limpiar filtros», reinicio al cambiar de pestaña, búsqueda con tildes, sin resultados, sin historial, nombres duplicados, borrado de artículo, cambio de tema y uso con teclado.
- [ ] La documentación visible y las reglas de mantenimiento se actualizan en el mismo cambio.
- [ ] No se ha roto ninguna funcionalidad anterior de Catálogo, Préstamos, devoluciones, Inicio o tema.

## 9. Dudas abiertas

Ninguna. Las cinco dudas de la versión 1.0 quedaron resueltas el 10 de diciembre de 2026:

1. **Límite de sugerencias:** se mantienen ocho sugerencias como máximo, con desplazamiento.
2. **Persistencia de los filtros:** no se conservan; al cambiar de pestaña o recargar vuelven al valor neutro y se muestra todo el historial.
3. **Tildes:** las búsquedas de artículo y persona no distinguen tildes.
4. **Botón «Limpiar filtros»:** se incluye, restablece los cuatro filtros y se deshabilita cuando no hay ninguno activo.
5. **Detalle del resumen:** solo el número de préstamos y la indicación de que el resultado está filtrado.
