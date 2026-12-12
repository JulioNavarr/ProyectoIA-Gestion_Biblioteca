'use strict';

/* Estado, artículos, préstamos y dibujo de la interfaz. */

/* 1. Estado y utilidades */

let datos = cargarDatos();
let temaActual = cargarTema();
let idEnEdicion = null;
let temporizadorMensaje = null;
/* Importación elegida y aún sin confirmar: null o { nombreArchivo, plan }. */
let importacionPendiente = null;
const buscadores = Object.create(null);

/* Texto y clase CSS de cada estado de préstamo. */
const ESTADOS = {
  disponible: { texto: 'Disponible', clase: 'disponible' },
  prestado: { texto: 'Prestado', clase: 'prestado' },
  devuelto: { texto: 'Devuelto', clase: 'devuelto' },
  retrasado: { texto: 'Retrasado', clase: 'retrasado' },
  'en curso': { texto: 'En curso', clase: 'encurso' }
};

/* Atajo de document.getElementById. */
function porId(id) {
  return document.getElementById(id);
}

/* 1.1. Controlador genérico de buscadores con sugerencias */

function registrarBuscador(config) {
  const entrada = Object.assign({ sugerencias: [], indice: -1 }, config);
  buscadores[entrada.clave] = entrada;

  const input = porId(entrada.inputId);
  const lista = porId(entrada.listaId);

  input.addEventListener('input', function () {
    abrirSugerencias(entrada.clave);
    if (entrada.alEscribir) {
      entrada.alEscribir();
    }
  });

  input.addEventListener('focus', function () {
    abrirSugerencias(entrada.clave);
  });

  input.addEventListener('blur', function () {
    cerrarSugerencias(entrada.clave);
  });

  input.addEventListener('keydown', function (evento) {
    manejarTeclasBuscador(entrada.clave, evento);
  });

  lista.addEventListener('mousedown', evitarPerderFoco);
  lista.addEventListener('click', function (evento) {
    manejarClicSugerencias(entrada.clave, evento);
  });
}

function abrirSugerencias(clave) {
  const entrada = buscadores[clave];

  if (!entrada) {
    return;
  }

  const input = porId(entrada.inputId);
  const lista = porId(entrada.listaId);

  if (input.disabled) {
    cerrarSugerencias(clave);
    return;
  }

  entrada.sugerencias = entrada.obtenerOpciones(input.value).slice(0, LIMITE_SUGERENCIAS_HISTORIAL);
  entrada.indice = -1;
  input.setAttribute('aria-expanded', 'true');
  input.removeAttribute('aria-activedescendant');

  if (entrada.sugerencias.length === 0) {
    lista.innerHTML = '<li class="buscador__vacio">' + escapar(entrada.mensajeVacio) + '</li>';
  } else {
    lista.innerHTML = entrada.sugerencias.map(function (opcion, indice) {
      return '<li class="buscador__opcion" id="' + entrada.clave + '-sugerencia-' + indice + '"' +
        ' role="option" aria-selected="false" data-indice="' + indice + '">' +
        escapar(entrada.etiqueta(opcion)) +
      '</li>';
    }).join('');
  }

  lista.hidden = false;
}

function cerrarSugerencias(clave) {
  const entrada = buscadores[clave];

  if (!entrada) {
    return;
  }

  const input = porId(entrada.inputId);
  const lista = porId(entrada.listaId);

  lista.hidden = true;
  lista.innerHTML = '';
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
  entrada.sugerencias = [];
  entrada.indice = -1;
}

function actualizarSugerenciaActiva(clave) {
  const entrada = buscadores[clave];

  if (!entrada) {
    return;
  }

  const input = porId(entrada.inputId);
  const lista = porId(entrada.listaId);

  lista.querySelectorAll('.buscador__opcion').forEach(function (opcion, indice) {
    const activa = indice === entrada.indice;
    opcion.classList.toggle('buscador__opcion--activa', activa);
    opcion.setAttribute('aria-selected', activa ? 'true' : 'false');

    if (activa) {
      input.setAttribute('aria-activedescendant', opcion.id);
      opcion.scrollIntoView({ block: 'nearest' });
    }
  });
}

function moverSugerencias(clave, paso) {
  const entrada = buscadores[clave];

  if (!entrada) {
    return;
  }

  const lista = porId(entrada.listaId);

  if (lista.hidden) {
    abrirSugerencias(clave);
  }

  if (entrada.sugerencias.length === 0) {
    return;
  }

  if (entrada.indice === -1) {
    entrada.indice = paso > 0 ? 0 : entrada.sugerencias.length - 1;
  } else {
    entrada.indice = (entrada.indice + paso + entrada.sugerencias.length) % entrada.sugerencias.length;
  }

  actualizarSugerenciaActiva(clave);
}

function elegirSugerencia(clave, indice) {
  const entrada = buscadores[clave];

  if (!entrada) {
    return;
  }

  const opcion = entrada.sugerencias[indice];

  if (!opcion) {
    return;
  }

  porId(entrada.inputId).value = entrada.etiqueta(opcion);
  cerrarSugerencias(clave);

  if (entrada.alElegir) {
    entrada.alElegir(opcion);
  }
}

function manejarTeclasBuscador(clave, evento) {
  const entrada = buscadores[clave];

  if (!entrada) {
    return;
  }

  if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
    evento.preventDefault();
    moverSugerencias(clave, evento.key === 'ArrowDown' ? 1 : -1);
  } else if (evento.key === 'Enter' && entrada.indice >= 0) {
    evento.preventDefault();
    elegirSugerencia(clave, entrada.indice);
  } else if (evento.key === 'Escape') {
    cerrarSugerencias(clave);
  }
}

function manejarClicSugerencias(clave, evento) {
  const opcion = evento.target.closest('li[data-indice]');

  if (!opcion) {
    return;
  }

  elegirSugerencia(clave, Number(opcion.dataset.indice));
}

function evitarPerderFoco(evento) {
  if (evento.target.closest('li[data-indice]')) {
    evento.preventDefault();
  }
}

/* Ordena artículos por nombre. */
function porNombre(a, b) {
  return a.nombre.localeCompare(b.nombre, 'es');
}

/* Busca un artículo por id. */
function buscarArticulo(id) {
  return datos.articulos.find(function (articulo) {
    return articulo.id === id;
  });
}

/* Todos los préstamos de un artículo. */
function prestamosDe(articuloId) {
  return datos.prestamos.filter(function (prestamo) {
    return prestamo.articuloId === articuloId;
  });
}

/* Primer préstamo sin devolver de un artículo. */
function prestamoActivoDe(articuloId) {
  return datos.prestamos.find(function (prestamo) {
    return prestamo.articuloId === articuloId && !prestamo.fechaDevolucion;
  });
}

/* Préstamos todavía no devueltos. */
function prestamosActivos() {
  return datos.prestamos.filter(function (prestamo) {
    return !prestamo.fechaDevolucion;
  });
}

/* Ordena por fecha prevista sin modificar el original. */
function ordenarPorPrevista(prestamos) {
  return prestamos.slice().sort(function (a, b) {
    return a.fechaPrevista.localeCompare(b.fechaPrevista);
  });
}

/* Hoy en formato AAAA-MM-DD. */
function hoyISO() {
  return fechaAISO(new Date());
}

function fechaAISO(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return anio + '-' + mes + '-' + dia;
}

/* Suma días a una fecha AAAA-MM-DD. */
function sumarDias(fechaISO, dias) {
  const partes = fechaISO.split('-');
  const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  fecha.setDate(fecha.getDate() + dias);
  return fechaAISO(fecha);
}

function generarId() {
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function formatearFecha(fechaISO) {
  if (!fechaISO) {
    return '—';
  }
  const partes = fechaISO.split('-');
  if (partes.length !== 3) {
    return fechaISO;
  }
  return partes[2] + '/' + partes[1] + '/' + partes[0];
}

function diasEntre(desdeISO, hastaISO) {
  const desde = desdeISO.split('-').map(Number);
  const hasta = hastaISO.split('-').map(Number);
  const inicio = Date.UTC(desde[0], desde[1] - 1, desde[2]);
  const fin = Date.UTC(hasta[0], hasta[1] - 1, hasta[2]);
  return Math.round((fin - inicio) / 86400000);
}

function textoDiasRetraso(dias) {
  return dias === 1 ? '1 día de retraso' : dias + ' días de retraso';
}

function estaPorVencer(prestamo, hoy) {
  if (prestamo.fechaDevolucion) {
    return false;
  }
  const dias = diasEntre(hoy || hoyISO(), prestamo.fechaPrevista);
  return dias >= 0 && dias <= 3;
}
/* Tiempo restante hasta la devolución. */
function textoDiasRestantes(dias) {
  if (dias === 0) {
    return 'hoy';
  }
  if (dias === 1) {
    return 'mañana';
  }
  return 'en ' + dias + ' días';
}

/* HTML de una etiqueta de estado. */
function etiquetaEstado(estado) {
  const info = ESTADOS[estado] || { texto: estado, clase: 'devuelto' };
  return '<span class="etiqueta etiqueta--' + info.clase + '">' + info.texto + '</span>';
}

/* Etiqueta de estado en la tabla de préstamos activos. */
function etiquetaEstadoPrestamo(prestamo) {
  if (estaPorVencer(prestamo, hoyISO())) {
    return '<span class="etiqueta etiqueta--proximo">Vence pronto</span>';
  }
  return etiquetaEstado(estadoPrestamo(prestamo, hoyISO()));
}

/* Escapa texto del usuario antes de usarlo en HTML. */
function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* Artículo nuevo, siempre disponible. */
function crearArticulo(codigo, nombre, tipo) {
  return {
    id: generarId(),
    codigo: codigo,
    nombre: nombre,
    tipo: tipo,
    estado: 'disponible'
  };
}

/* Deja la fecha de devolución entre hoy y dentro de 7 días. */
function configurarFechaPrestamo() {
  const fecha = porId('prestamo-fecha');
  fecha.min = hoyISO();
  fecha.value = sumarDias(hoyISO(), 7);
}

/* Aviso flotante temporal. */
function mostrarMensaje(texto, tipo) {
  const mensaje = porId('mensaje');
  mensaje.textContent = texto;
  mensaje.className = 'mensaje mensaje--' + (tipo || 'info');
  mensaje.hidden = false;

  clearTimeout(temporizadorMensaje);
  temporizadorMensaje = setTimeout(function () {
    mensaje.hidden = true;
  }, 5000);
}

/* Tema claro / oscuro */

function aplicarTema(tema, persistir) {
  temaActual = tema === 'oscuro' ? 'oscuro' : 'claro';
  const esOscuro = temaActual === 'oscuro';

  document.documentElement.dataset.tema = temaActual;

  const boton = porId('boton-tema');
  boton.setAttribute('aria-pressed', esOscuro ? 'true' : 'false');
  boton.setAttribute('aria-label', esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  boton.title = esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';

  const iconoSol = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const iconoLuna = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  porId('icono-tema').innerHTML = esOscuro ? iconoSol : iconoLuna;
  porId('texto-tema').textContent = esOscuro ? 'Modo claro' : 'Modo oscuro';

  if (persistir) {
    guardarTema(temaActual);
  }
}

function alternarTema() {
  aplicarTema(temaActual === 'oscuro' ? 'claro' : 'oscuro', true);
}

/* El estado del artículo depende de sus préstamos activos. */
function sincronizarEstados() {
  datos.articulos.forEach(function (articulo) {
    articulo.estado = prestamoActivoDe(articulo.id) ? 'prestado' : 'disponible';
  });
}

/* Guarda y vuelve a dibujar la interfaz. */
function guardarYRefrescar() {
  // sincronizarEstados();  // Eliminado

  if (!guardarDatos(datos)) {
    mostrarMensaje('No se pudieron guardar los datos en este navegador.', 'error');
  }

  renderizarTodo();
}

/* 2. Artículos */

function guardarArticulo(evento) {
  evento.preventDefault();

  const codigo = porId('articulo-codigo').value.trim();
  const nombre = porId('articulo-nombre').value.trim();
  const tipo = porId('articulo-tipo').value;

  if (!codigo || !nombre || !tipo) {
    mostrarMensaje('Completa el código, el nombre y el tipo del artículo.', 'error');
    return;
  }

  const codigoRepetido = datos.articulos.some(function (articulo) {
    return articulo.codigo.toLowerCase() === codigo.toLowerCase() && articulo.id !== idEnEdicion;
  });

  if (codigoRepetido) {
    mostrarMensaje('Ya existe un artículo con el código «' + codigo + '».', 'error');
    porId('articulo-codigo').focus();
    return;
  }

  const estabaEditando = idEnEdicion !== null;

  if (estabaEditando) {
    const articulo = buscarArticulo(idEnEdicion);

    if (!articulo) {
      limpiarFormularioArticulo();
      guardarYRefrescar();
      mostrarMensaje('El artículo que intentabas editar ya no existe.', 'error');
      return;
    }

    articulo.codigo = codigo;
    articulo.nombre = nombre;
    articulo.tipo = tipo;
  } else {
    datos.articulos.push(crearArticulo(codigo, nombre, tipo));
  }

  /* Limpia filtros para ver siempre el artículo guardado. */
  porId('buscar').value = '';
  porId('filtro-tipo').value = '';

  limpiarFormularioArticulo();
  guardarYRefrescar();
  mostrarMensaje(estabaEditando ? 'Artículo actualizado.' : 'Artículo añadido al catálogo.', 'exito');
}

/* Modal de edición del artículo */

let idModalEdicion = null;

function abrirModalEdicion(id) {
  const articulo = buscarArticulo(id);
  if (!articulo) {
    return;
  }

  idModalEdicion = id;
  porId('modal-edicion-nombre').value = articulo.nombre;
  const selectTipo = porId('modal-edicion-tipo');
  selectTipo.innerHTML = '';

  const tipos = Array.from(porId('articulo-tipo').options)
    .map(function (opcion) { return opcion.value; })
    .filter(function (valor) { return valor !== ''; });

  if (articulo.tipo && tipos.indexOf(articulo.tipo) === -1) {
    tipos.push(articulo.tipo);
  }

  tipos.forEach(function (tipo) {
    const option = document.createElement('option');
    option.value = tipo;
    option.textContent = tipo;
    selectTipo.appendChild(option);
  });
  selectTipo.value = articulo.tipo;
  porId('modal-edicion-error').hidden = true;
  porId('modal-edicion-articulo').hidden = false;
}

function guardarModalEdicion() {
  const nombre = porId('modal-edicion-nombre').value.trim();
  const tipo = porId('modal-edicion-tipo').value;

  if (esNombreVacio(nombre)) {
    porId('modal-edicion-error').textContent = 'El nombre no puede quedar vacío.';
    porId('modal-edicion-error').hidden = false;
    return;
  }

  if (!tipo) {
    porId('modal-edicion-error').textContent = 'Selecciona un tipo.';
    porId('modal-edicion-error').hidden = false;
    return;
  }

  const articulo = buscarArticulo(idModalEdicion);
  if (!articulo) {
    ocultarModalEdicion();
    return;
  }

  articulo.nombre = nombre;
  articulo.tipo = tipo;

  ocultarModalEdicion();
  guardarYRefrescar();
}

function cancelarModalEdicion() {
  ocultarModalEdicion();
}

function ocultarModalEdicion() {
  porId('modal-edicion-articulo').hidden = true;
}

function limpiarFormularioArticulo() {
  porId('form-articulo').reset();
  idEnEdicion = null;
  porId('titulo-formulario-articulo').textContent = 'Nuevo artículo';
  porId('boton-guardar').textContent = 'Añadir artículo';
  porId('boton-cancelar').hidden = true;
  porId('ayuda-formulario').textContent = 'El estado se cambia solo al prestar o devolver.';
}

function cancelarEdicion() {
  limpiarFormularioArticulo();
  mostrarMensaje('Edición cancelada.', 'info');
}

/* Modal de confirmación de borrado */

let idModalBorrado = null;

function abrirModalBorrado(id) {
  const articulo = buscarArticulo(id);
  if (!articulo) {
    return;
  }

  idModalBorrado = id;
  const textoBorrado = porId('modal-borrado-texto');
  textoBorrado.textContent = '';
  textoBorrado.appendChild(document.createTextNode('Se va a eliminar el artículo '));
  const negrita = document.createElement('strong');
  negrita.textContent = etiquetaConfirmacion(articulo);
  textoBorrado.appendChild(negrita);
  textoBorrado.appendChild(document.createTextNode('.'));
  textoBorrado.appendChild(document.createElement('br'));
  textoBorrado.appendChild(document.createTextNode('¿Estás seguro?'));
  porId('modal-borrado-aviso').textContent = 'Todos los préstamos de este artículo también se eliminarán.';
  porId('modal-borrado-articulo').hidden = false;
}

function cancelarModalBorrado() {
  porId('modal-borrado-articulo').hidden = true;
}

function confirmarBorrado() {
  if (idModalBorrado === null) {
    return;
  }

  const id = idModalBorrado;
  datos.articulos = datos.articulos.filter(function (otro) {
    return otro.id !== id;
  });
  datos.prestamos = datos.prestamos.filter(function (prestamo) {
    return prestamo.articuloId !== id;
  });

  porId('modal-borrado-articulo').hidden = true;
  idModalBorrado = null;
  guardarYRefrescar();
  mostrarMensaje('Artículo borrado del catálogo.', 'exito');
}

/* Importación y exportación del catálogo en CSV */

/* Descarga todo el catálogo como CSV, ignorando búsqueda y filtro. */
function exportarCatalogo() {
  const contenido = generarCSV(ordenarArticulosPorNombre(datos.articulos));
  const nombre = nombreArchivoCatalogo(hoyISO());
  const archivo = new Blob([contenido], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement('a');

  enlace.href = url;
  enlace.download = nombre;
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 0);
}

/* Oculta el resultado anterior y abre el selector de archivo. */
function iniciarImportacion() {
  const resultado = porId('resultado-importacion');

  resultado.textContent = '';
  resultado.hidden = true;

  const archivo = porId('archivo-importar');
  archivo.value = '';
  archivo.click();
}

/* Lee el archivo elegido en UTF-8 estricto y prepara el resumen previo. */
function leerArchivoImportacion(evento) {
  const entrada = evento.target;
  const archivo = entrada.files && entrada.files[0];

  if (!archivo) {
    return;
  }

  archivo.arrayBuffer().then(function (bytes) {
    procesarArchivoImportacion(archivo.name, bytes);
  }).catch(function () {
    mostrarErrorImportacion('No se pudo leer el archivo. Elige un archivo CSV válido.');
  }).then(function () {
    /* Permite volver a elegir el mismo archivo en otra ocasión. */
    entrada.value = '';
  });
}

/* Decodifica, analiza y planifica el archivo; abre el modal si se reconoce. */
function procesarArchivoImportacion(nombreArchivo, bytes) {
  let texto;

  try {
    texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (error) {
    mostrarErrorImportacion('El archivo no está en UTF-8 válido. Guárdalo en UTF-8 e inténtalo de nuevo.');
    return;
  }

  const analisis = analizarCSV(texto);

  if (!analisis.reconocido) {
    mostrarErrorImportacion(mensajeErrorFormatoCSV(analisis.motivo));
    return;
  }

  const plan = planificarImportacion(analisis.filas, datos.articulos);
  importacionPendiente = { nombreArchivo: nombreArchivo, plan: plan };
  abrirResumenImportacion();
}

/* Mensaje en español para cada motivo de formato no reconocido. */
function mensajeErrorFormatoCSV(motivo) {
  if (motivo === 'vacio') {
    return 'El archivo está vacío.';
  }

  if (motivo === 'sin-cabecera') {
    return 'El archivo no tiene cabecera.';
  }

  if (motivo === 'comillas') {
    return 'El entrecomillado del archivo no se puede interpretar.';
  }

  return 'La cabecera debe ser exactamente «Código;Nombre;Tipo», en ese orden.';
}

/* Muestra el error sin abrir el modal ni tocar el catálogo. */
function mostrarErrorImportacion(mensaje) {
  importacionPendiente = null;

  const resultado = porId('resultado-importacion');
  resultado.textContent = mensaje;
  resultado.hidden = false;

  mostrarMensaje(mensaje, 'error');
}

/* Rellena y abre el modal con el resumen previo de la importación pendiente. */
function abrirResumenImportacion() {
  if (!importacionPendiente) {
    return;
  }

  const plan = importacionPendiente.plan;
  const hayImportables = plan.importables.length > 0;
  const nota = porId('modal-importacion-nota');

  porId('modal-importacion-nombre').textContent = importacionPendiente.nombreArchivo;
  porId('modal-importacion-resumen').textContent = textoResumenImportacion(plan, 'previo');
  nota.textContent = 'No se añadirá ningún artículo. Revisa el archivo e inténtalo de nuevo.';
  nota.hidden = hayImportables;
  porId('modal-importacion-error').hidden = true;

  porId('modal-importacion-cancelar').hidden = !hayImportables;
  porId('modal-importacion-confirmar').hidden = !hayImportables;
  porId('modal-importacion-cerrar').hidden = hayImportables;

  porId('modal-importacion').hidden = false;

  /* El foco inicial va al botón principal; al cerrar volverá a «Importar CSV». */
  const botonPrincipal = hayImportables
    ? porId('modal-importacion-confirmar')
    : porId('modal-importacion-cerrar');
  botonPrincipal.focus();
}

/* Cierra el modal sin aplicar cambios y devuelve el foco a «Importar CSV». */
function cerrarModalImportacion() {
  importacionPendiente = null;
  porId('modal-importacion').hidden = true;
  porId('boton-importar-catalogo').focus();
}

/* Aplica el plan pendiente de forma atómica y actualiza la interfaz. */
function confirmarImportacion() {
  const pendiente = importacionPendiente;

  if (!pendiente || pendiente.plan.importables.length === 0) {
    cerrarModalImportacion();
    return;
  }

  const plan = pendiente.plan;
  const nuevos = plan.importables.map(function (articuloImportado) {
    return crearArticulo(articuloImportado.codigo, articuloImportado.nombre, articuloImportado.tipo);
  });
  const candidatos = {
    articulos: datos.articulos.concat(nuevos),
    prestamos: datos.prestamos
  };

  /* Guarda antes de asignar: si falla, el catálogo queda exactamente igual. */
  if (!guardarDatos(candidatos)) {
    const error = porId('modal-importacion-error');
    error.textContent = 'No se pudo guardar la importación. El catálogo no ha cambiado.';
    error.hidden = false;
    porId('modal-importacion-confirmar').focus();
    return;
  }

  datos = candidatos;

  /* Limpia búsqueda y filtro para que los importados queden visibles. */
  porId('buscar').value = '';
  porId('filtro-tipo').value = '';

  cerrarModalImportacion();
  renderizarTodo();

  const resultado = porId('resultado-importacion');
  resultado.textContent = textoResumenImportacion(plan, 'final');
  resultado.hidden = false;

  mostrarMensaje('Importación completada.', 'exito');
}

/* 3. Préstamos y devoluciones */

/* Busca un artículo por su etiqueta visible, su código o su nombre exactos. */
function buscarArticuloPorTexto(texto) {
  const buscado = texto.trim().toLowerCase();
  if (!buscado) {
    return null;
  }

  const porEtiqueta = datos.articulos.find(function (articulo) {
    return etiquetaArticulo(articulo).toLowerCase() === buscado;
  });
  if (porEtiqueta) {
    return porEtiqueta;
  }

  const porCodigo = datos.articulos.find(function (articulo) {
    return articulo.codigo.toLowerCase() === buscado;
  });
  if (porCodigo) {
    return porCodigo;
  }

  const porNombre = datos.articulos.filter(function (articulo) {
    return articulo.nombre.toLowerCase() === buscado;
  });
  return porNombre.length === 1 ? porNombre[0] : null;
}

function registrarPrestamo(evento) {
  evento.preventDefault();

  const textoArticulo = porId('prestamo-articulo').value;
  const persona = porId('prestamo-persona').value.trim();
  const fechaPrevista = porId('prestamo-fecha').value;
  const articulo = buscarArticuloPorTexto(textoArticulo);

  if (!articulo) {
    mostrarMensaje('No se encontró ese artículo. Escribe el nombre o el código y elige una sugerencia.', 'error');
    porId('prestamo-articulo').focus();
    return;
  }

  if (articulo.estado !== 'disponible') {
    mostrarMensaje('Ese artículo ya está prestado. Elige otro.', 'error');
    guardarYRefrescar();
    return;
  }

  if (!persona) {
    mostrarMensaje('Escribe el nombre de la persona que se lleva el artículo.', 'error');
    porId('prestamo-persona').focus();
    return;
  }

  if (!fechaPrevista) {
    mostrarMensaje('Indica la fecha de devolución prevista.', 'error');
    return;
  }

  if (fechaPrevista < hoyISO()) {
    mostrarMensaje('La fecha de devolución no puede ser anterior a hoy.', 'error');
    return;
  }

  datos.prestamos.push({
    id: generarId(),
    articuloId: articulo.id,
    persona: persona,
    fechaPrestamo: hoyISO(),
    fechaPrevista: fechaPrevista,
    fechaDevolucion: null
  });
  articulo.estado = 'prestado';

  porId('form-prestamo').reset();
  configurarFechaPrestamo();

  guardarYRefrescar();
  mostrarMensaje('Préstamo registrado para ' + persona + '.', 'exito');
}

function devolverPrestamo(id) {
  const prestamo = datos.prestamos.find(function (otro) {
    return otro.id === id;
  });

  if (!prestamo || prestamo.fechaDevolucion) {
    return;
  }

  const articulo = buscarArticulo(prestamo.articuloId);
  const nombre = articulo ? articulo.nombre : 'el artículo';

  if (!confirm('¿Registrar la devolución de «' + nombre + '»?')) {
    return;
  }

  prestamo.fechaDevolucion = hoyISO();
  if (articulo) {
    articulo.estado = 'disponible';
  }

  guardarYRefrescar();
  mostrarMensaje('Devolución registrada. «' + nombre + '» vuelve a estar disponible.', 'exito');
}

/* 4. Dibujo de pantallas */

function renderizarTodo() {
  rellenarSelects();
  renderizarInicio();
  renderizarCatalogo();
  renderizarPrestamos();
  renderizarHistorial();
}

/* 4.1. Selects */

function rellenarSelects() {
  rellenarFiltroTipos();
  rellenarBuscadorPrestamo();
  rellenarFiltroHistorial();
}

function rellenarFiltroTipos() {
  const select = porId('filtro-tipo');
  const seleccionado = select.value;
  const tipos = [];

  datos.articulos.forEach(function (articulo) {
    if (!tipos.includes(articulo.tipo)) {
      tipos.push(articulo.tipo);
    }
  });
  tipos.sort(function (a, b) {
    return a.localeCompare(b, 'es');
  });

  let html = '<option value="">Todos los tipos</option>';
  tipos.forEach(function (tipo) {
    html += '<option value="' + escapar(tipo) + '">' + escapar(tipo) + '</option>';
  });
  select.innerHTML = html;

  if (tipos.includes(seleccionado)) {
    select.value = seleccionado;
  }
}

/* Artículos disponibles ordenados por nombre. */
function articulosDisponibles() {
  return datos.articulos
    .filter(function (articulo) {
      return articulo.estado === 'disponible';
    })
    .sort(porNombre);
}

/* Hasta 8 artículos cuya etiqueta contiene el texto buscado. */
function filtrarArticulosDisponibles(texto) {
  const buscado = texto.trim().toLowerCase();

  return articulosDisponibles().filter(function (articulo) {
    return !buscado || etiquetaArticulo(articulo).toLowerCase().includes(buscado);
  }).slice(0, 8);
}

function rellenarBuscadorPrestamo() {
  const input = porId('prestamo-articulo');
  const disponibles = articulosDisponibles();

  input.disabled = disponibles.length === 0;
  input.placeholder = disponibles.length === 0
    ? 'No hay artículos disponibles'
    : 'Nombre o código...';

  if (disponibles.length === 0) {
    input.value = '';
  }

  cerrarSugerencias('prestamo');
}

/* 4.2. Inicio */

/* Dibuja una de las listas de avisos del resumen. */
function renderizarAvisos(idLista, prestamos, mensajeVacio, textoDias, sufijoClase, iconoSVG) {
  const lista = porId(idLista);

  if (prestamos.length === 0) {
    const icono = iconoSVG || '';
    lista.innerHTML = '<li class="aviso-vacio">' +
      '<span class="aviso-vacio__icono" aria-hidden="true">' + icono + '</span>' +
      '<span>' + mensajeVacio + '</span>' +
    '</li>';
    return;
  }

  lista.innerHTML = ordenarPorPrevista(prestamos).map(function (prestamo) {
    const articulo = buscarArticulo(prestamo.articuloId);
    const nombre = articulo ? articulo.nombre : 'Artículo borrado';
    const claseDias = sufijoClase ? ' aviso__dias--' + sufijoClase : '';

    return '<li>' +
      '<span>' +
        '<span class="aviso__nombre">' + escapar(nombre) + '</span><br>' +
        '<span class="aviso__detalle">' + escapar(prestamo.persona) +
          ' · prevista el ' + formatearFecha(prestamo.fechaPrevista) +
        '</span>' +
      '</span>' +
      '<span class="aviso__dias' + claseDias + '">' + textoDias(prestamo) + '</span>' +
    '</li>';
  }).join('');
}

function renderizarInicio() {
  const total = datos.articulos.length;
  const disponibles = datos.articulos.filter(function (articulo) {
    return articulo.estado === 'disponible';
  }).length;
  const activos = prestamosActivos();
  const retrasados = activos.filter(function (prestamo) {
    return prestamo.fechaPrevista < hoyISO();
  });
  const porVencer = activos.filter(function (prestamo) {
    return estaPorVencer(prestamo, hoyISO());
  });

  porId('dato-articulos').textContent = total;
  porId('dato-disponibles').textContent = disponibles;
  porId('dato-prestados').textContent = total - disponibles;
  porId('dato-retrasados').textContent = retrasados.length;

  const iconoReloj = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  const iconoCalendario = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';

  renderizarAvisos('lista-retrasos', retrasados,
    'No hay préstamos en esta categoría',
    function (prestamo) {
      return textoDiasRetraso(diasEntre(prestamo.fechaPrevista, hoyISO()));
    }, '', iconoReloj);

  renderizarAvisos('lista-vencen', porVencer,
    'No hay préstamos en esta categoría',
    function (prestamo) {
      return textoDiasRestantes(diasEntre(hoyISO(), prestamo.fechaPrevista));
    }, 'proximo', iconoCalendario);
}

/* 4.3. Catálogo */

function renderizarCatalogo() {
  const busqueda = porId('buscar').value.trim().toLowerCase();
  const tipo = porId('filtro-tipo').value;

  const filtrados = ordenarArticulosPorNombre(datos.articulos
    .filter(function (articulo) {
      const coincideTexto =
        articulo.nombre.toLowerCase().includes(busqueda) ||
        articulo.codigo.toLowerCase().includes(busqueda);
      const coincideTipo = tipo === '' || articulo.tipo === tipo;
      return coincideTexto && coincideTipo;
    }));

  porId('tabla-catalogo').innerHTML = filtrados.map(function (articulo) {
    return '<tr>' +
      '<td data-label="Código"><span class="codigo">' + escapar(articulo.codigo) + '</span></td>' +
      '<td data-label="Nombre">' + escapar(articulo.nombre) + '</td>' +
      '<td data-label="Tipo">' + escapar(articulo.tipo) + '</td>' +
      '<td data-label="Estado">' + etiquetaEstado(articulo.estado) + '</td>' +
      '<td data-label="Acciones" class="celda-acciones">' +
        '<div class="acciones">' +
          '<button type="button" class="boton boton--secundario boton--pequeno" data-accion="historial" data-id="' + articulo.id + '">Historial</button>' +
          '<button type="button" class="boton boton--secundario boton--pequeno" data-accion="editar" data-id="' + articulo.id + '">Editar</button>' +
          '<button type="button" class="boton boton--peligro boton--pequeno" data-accion="borrar" data-id="' + articulo.id + '">Borrar</button>' +
        '</div>' +
      '</td>' +
    '</tr>';
  }).join('');

  porId('contador-catalogo').textContent = textoContador(filtrados.length, datos.articulos.length);

  const vacio = porId('vacio-catalogo');
  const contenedor = porId('contenedor-catalogo');

  if (filtrados.length > 0) {
    vacio.hidden = true;
    contenedor.hidden = false;
  } else {
    contenedor.hidden = true;
    vacio.hidden = false;

    if (datos.articulos.length === 0) {
      vacio.textContent = 'El catálogo está vacío. Añade un artículo.';
    } else {
      vacio.textContent = 'Ningún artículo coincide con la búsqueda o el filtro.';
    }
  }
}

function textoContador(mostrados, total) {
  if (total === 0) {
    return 'Sin artículos en el catálogo';
  }
  if (mostrados === total) {
    return total === 1 ? '1 artículo' : total + ' artículos';
  }
  return 'Mostrando ' + mostrados + ' de ' + total + ' artículos';
}

/* 4.4. Préstamos */

function renderizarPrestamos() {
  const activos = ordenarPorPrevista(prestamosActivos());

  porId('tabla-prestamos').innerHTML = activos.map(function (prestamo) {
    const articulo = buscarArticulo(prestamo.articuloId);
    const nombre = articulo ? articulo.nombre : 'Artículo borrado';
    const codigo = articulo ? articulo.codigo : '—';

    return '<tr>' +
      '<td data-label="Artículo">' +
        '<span>' +
          '<span class="aviso__nombre">' + escapar(nombre) + '</span><br>' +
          '<span class="codigo">' + escapar(codigo) + '</span>' +
        '</span>' +
      '</td>' +
      '<td data-label="Persona">' + escapar(prestamo.persona) + '</td>' +
      '<td data-label="Prestado el">' + formatearFecha(prestamo.fechaPrestamo) + '</td>' +
      '<td data-label="Devolución prevista">' + formatearFecha(prestamo.fechaPrevista) + '</td>' +
      '<td data-label="Estado">' + etiquetaEstadoPrestamo(prestamo) + '</td>' +
      '<td data-label="Acciones" class="celda-acciones">' +
        '<div class="acciones">' +
          '<button type="button" class="boton boton--principal boton--pequeno" data-accion="devolver" data-id="' + prestamo.id + '">Devolver</button>' +
        '</div>' +
      '</td>' +
    '</tr>';
  }).join('');

  const contador = porId('contador-prestamos');
  if (activos.length === 0) {
    contador.textContent = 'Ninguno';
  } else if (activos.length === 1) {
    contador.textContent = '1 préstamo';
  } else {
    contador.textContent = activos.length + ' préstamos';
  }

  porId('contenedor-prestamos').hidden = activos.length === 0;
  porId('vacio-prestamos').hidden = activos.length > 0;

  const disponibles = datos.articulos.filter(function (articulo) {
    return articulo.estado === 'disponible';
  }).length;
  const ayuda = porId('ayuda-prestamo');

  if (datos.articulos.length === 0) {
    ayuda.textContent = 'Primero añade artículos en la pestaña Catálogo.';
  } else if (disponibles === 0) {
    ayuda.textContent = 'Todos los artículos están prestados. Registra una devolución para poder prestar de nuevo.';
  } else {
    ayuda.textContent = 'Escribe el nombre o el código; solo aparecen los disponibles.';
  }
}

/* 4.5. Historial */

function rellenarFiltroHistorial() {
  const select = porId('historial-tipo');
  const seleccionado = select.value;
  const tipos = tiposConHistorial(datos.articulos, datos.prestamos);

  let html = '<option value="">Todos los tipos</option>';
  tipos.forEach(function (tipo) {
    html += '<option value="' + escapar(tipo) + '">' + escapar(tipo) + '</option>';
  });
  select.innerHTML = html;

  if (tipos.includes(seleccionado)) {
    select.value = seleccionado;
  }
}

function leerFiltrosHistorial() {
  return {
    tipo: porId('historial-tipo').value,
    estado: porId('historial-estado').value,
    articulo: porId('historial-articulo').value,
    persona: porId('historial-persona').value
  };
}

function actualizarBotonLimpiar(filtros) {
  const boton = porId('boton-limpiar-historial');
  boton.disabled = datos.prestamos.length === 0 || !hayFiltrosActivos(filtros);
}

function deshabilitarFiltrosHistorial(deshabilitar) {
  ['historial-tipo', 'historial-estado', 'historial-articulo', 'historial-persona']
    .forEach(function (id) {
      porId(id).disabled = deshabilitar;
    });
}

function textoResumenHistorial(cantidad, filtrado) {
  const texto = cantidad === 1 ? '1 préstamo' : cantidad + ' préstamos';
  return filtrado ? texto + ' · filtrado' : texto;
}

function renderizarHistorial() {
  const contenedor = porId('contenedor-historial');
  const vacio = porId('vacio-historial');
  const resumen = porId('historial-resumen');
  const cuerpo = porId('tabla-historial');
  const hoy = hoyISO();
  const hayHistorial = datos.prestamos.length > 0;

  if (!hayHistorial) {
    porId('historial-tipo').value = '';
    porId('historial-estado').value = '';
    porId('historial-articulo').value = '';
    porId('historial-persona').value = '';
    cerrarSugerencias('historial-articulo');
    cerrarSugerencias('historial-persona');
    deshabilitarFiltrosHistorial(true);
    actualizarBotonLimpiar({ tipo: '', estado: '', articulo: '', persona: '' });

    cuerpo.innerHTML = '';
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = 'Todavía no hay préstamos registrados. Aparecerán aquí cuando registres el primero.';
    resumen.textContent = '';
    return;
  }

  deshabilitarFiltrosHistorial(false);

  const filtros = leerFiltrosHistorial();
  const visibles = ordenarHistorial(
    filtrarHistorial(datos.prestamos, datos.articulos, filtros, hoy),
    datos.articulos
  );

  resumen.textContent = textoResumenHistorial(visibles.length, hayFiltrosActivos(filtros));
  actualizarBotonLimpiar(filtros);

  if (visibles.length === 0) {
    cuerpo.innerHTML = '';
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = 'No hay préstamos que coincidan con los filtros.';
    return;
  }

  cuerpo.innerHTML = visibles.map(function (prestamo) {
    const articulo = buscarArticulo(prestamo.articuloId);
    const estado = estadoPrestamo(prestamo, hoy);
    const celdaArticulo = articulo
      ? '<span class="celda-articulo">' +
          '<span class="codigo">' + escapar(articulo.codigo) + '</span>' +
          '<span class="celda-articulo__nombre">' + escapar(articulo.nombre) + '</span>' +
        '</span>'
      : '<span class="celda-articulo">' +
          '<span class="codigo">—</span>' +
          '<span class="celda-articulo__nombre">Artículo borrado</span>' +
        '</span>';

    return '<tr>' +
      '<td data-label="Artículo">' + celdaArticulo + '</td>' +
      '<td data-label="Persona">' + escapar(prestamo.persona) + '</td>' +
      '<td data-label="Prestado el">' + formatearFecha(prestamo.fechaPrestamo) + '</td>' +
      '<td data-label="Devolución prevista">' + formatearFecha(prestamo.fechaPrevista) + '</td>' +
      '<td data-label="Devuelto el">' + formatearFecha(prestamo.fechaDevolucion) + '</td>' +
      '<td data-label="Estado">' + etiquetaEstado(estado) + '</td>' +
    '</tr>';
  }).join('');

  contenedor.hidden = false;
  vacio.hidden = true;
}

function limpiarFiltrosHistorial() {
  porId('historial-tipo').value = '';
  porId('historial-estado').value = '';
  porId('historial-articulo').value = '';
  porId('historial-persona').value = '';
  cerrarSugerencias('historial-articulo');
  cerrarSugerencias('historial-persona');
  renderizarHistorial();
}

/* 4.6. Pestañas */

function mostrarPestana(nombre) {
  const panelAnterior = document.querySelector('.panel--activo');
  const pestanaAnterior = panelAnterior ? panelAnterior.id.replace('panel-', '') : null;

  document.querySelectorAll('.nav-item').forEach(function (item) {
    const activa = item.dataset.pestana === nombre;
    item.classList.toggle('nav-item--activa', activa);

    if (activa) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }
  });

  document.querySelectorAll('.panel').forEach(function (panel) {
    panel.classList.toggle('panel--activo', panel.id === 'panel-' + nombre);
  });

  if (nombre === 'historial' && pestanaAnterior !== 'historial') {
    limpiarFiltrosHistorial();
  }
}

/* 5. Eventos */

function manejarAccionCatalogo(evento) {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) {
    return;
  }

  const id = boton.dataset.id;
  const accion = boton.dataset.accion;

  if (accion === 'editar') {
    abrirModalEdicion(id);
  } else if (accion === 'borrar') {
    abrirModalBorrado(id);
  } else if (accion === 'historial') {
    const articulo = buscarArticulo(id);
    mostrarPestana('historial');

    porId('historial-tipo').value = '';
    porId('historial-estado').value = '';
    porId('historial-articulo').value = '';
    porId('historial-persona').value = '';

    cerrarSugerencias('historial-articulo');
    cerrarSugerencias('historial-persona');

    const tieneHistorial = idsConHistorial(datos.prestamos).has(id);

    if (articulo && tieneHistorial) {
      porId('historial-articulo').value = etiquetaArticulo(articulo);
      renderizarHistorial();
    } else {
      porId('vacio-historial').hidden = false;
      porId('vacio-historial').textContent = 'Este artículo no tiene registros en el historial';
      porId('contenedor-historial').hidden = true;
    }
  }
}

function manejarAccionPrestamos(evento) {
  const boton = evento.target.closest('button[data-accion="devolver"]');
  if (!boton) {
    return;
  }
  devolverPrestamo(boton.dataset.id);
}

function conectarEventos() {
  document.querySelectorAll('.nav-item').forEach(function (item) {
    item.addEventListener('click', function () {
      mostrarPestana(item.dataset.pestana);
    });
  });

  const botonNuevoPrestamo = porId('boton-nuevo-prestamo');
  if (botonNuevoPrestamo) {
    botonNuevoPrestamo.addEventListener('click', function () {
      mostrarPestana('prestamos');
    });
  }

  porId('form-articulo').addEventListener('submit', guardarArticulo);
  porId('boton-cancelar').addEventListener('click', cancelarEdicion);
  porId('modal-edicion-cancelar').addEventListener('click', cancelarModalEdicion);
  porId('modal-edicion-guardar').addEventListener('click', guardarModalEdicion);
  porId('modal-borrado-cancelar').addEventListener('click', cancelarModalBorrado);
  porId('modal-borrado-borrar').addEventListener('click', confirmarBorrado);
  porId('buscar').addEventListener('input', renderizarCatalogo);
  porId('filtro-tipo').addEventListener('change', renderizarCatalogo);
  porId('tabla-catalogo').addEventListener('click', manejarAccionCatalogo);
  porId('boton-exportar-catalogo').addEventListener('click', exportarCatalogo);
  porId('boton-importar-catalogo').addEventListener('click', iniciarImportacion);
  porId('archivo-importar').addEventListener('change', leerArchivoImportacion);
  porId('modal-importacion-confirmar').addEventListener('click', confirmarImportacion);
  porId('modal-importacion-cancelar').addEventListener('click', cerrarModalImportacion);
  porId('modal-importacion-cerrar').addEventListener('click', cerrarModalImportacion);

  porId('form-prestamo').addEventListener('submit', registrarPrestamo);
  porId('tabla-prestamos').addEventListener('click', manejarAccionPrestamos);

  registrarBuscador({
    clave: 'prestamo',
    inputId: 'prestamo-articulo',
    listaId: 'sugerencias-prestamo',
    mensajeVacio: 'No hay artículos que coincidan.',
    obtenerOpciones: filtrarArticulosDisponibles,
    etiqueta: etiquetaArticulo
  });

  registrarBuscador({
    clave: 'historial-articulo',
    inputId: 'historial-articulo',
    listaId: 'sugerencias-historial-articulo',
    mensajeVacio: 'No hay artículos que coincidan.',
    obtenerOpciones: function (texto) {
      return sugerenciasArticulosHistorial(
        datos.articulos,
        datos.prestamos,
        texto,
        LIMITE_SUGERENCIAS_HISTORIAL
      );
    },
    etiqueta: etiquetaArticulo,
    alEscribir: renderizarHistorial,
    alElegir: renderizarHistorial
  });

  registrarBuscador({
    clave: 'historial-persona',
    inputId: 'historial-persona',
    listaId: 'sugerencias-historial-persona',
    mensajeVacio: 'No hay personas que coincidan.',
    obtenerOpciones: function (texto) {
      return sugerenciasPersonasHistorial(
        datos.prestamos,
        texto,
        LIMITE_SUGERENCIAS_HISTORIAL
      );
    },
    etiqueta: function (persona) {
      return persona;
    },
    alEscribir: renderizarHistorial,
    alElegir: renderizarHistorial
  });

  porId('historial-tipo').addEventListener('change', renderizarHistorial);
  porId('historial-estado').addEventListener('change', renderizarHistorial);
  porId('boton-limpiar-historial').addEventListener('click', limpiarFiltrosHistorial);

  porId('boton-tema').addEventListener('click', alternarTema);
}

/* Arranque */

function iniciar() {
  // sincronizarEstados();  // Eliminado
  configurarFechaPrestamo();

  aplicarTema(temaActual, false);
  conectarEventos();
  renderizarTodo();
}

iniciar();
