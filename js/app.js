'use strict';

/* Estado, artículos, préstamos y dibujo de la interfaz. */

/* 1. Estado y utilidades */

let datos = cargarDatos();
let temaActual = cargarTema();
let idEnEdicion = null;
let temporizadorMensaje = null;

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

function estadoPrestamo(prestamo, hoy) {
  const fechaHoy = hoy || hoyISO();
  if (prestamo.fechaDevolucion) {
    return 'devuelto';
  }
  if (prestamo.fechaPrevista < fechaHoy) {
    return 'retrasado';
  }
  return 'en curso';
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

/* Opciones de artículo para un select. */
function opcionesArticulo(articulos) {
  return articulos.map(function (articulo) {
    return '<option value="' + articulo.id + '">' +
      escapar(articulo.codigo + ' · ' + articulo.nombre) + '</option>';
  }).join('');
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

function editarArticulo(id) {
  const articulo = buscarArticulo(id);
  if (!articulo) {
    return;
  }

  idEnEdicion = id;
  porId('titulo-formulario-articulo').textContent = 'Editar artículo';
  porId('articulo-codigo').value = articulo.codigo;
  porId('articulo-nombre').value = articulo.nombre;
  porId('articulo-tipo').value = articulo.tipo;
  porId('boton-guardar').textContent = 'Guardar cambios';
  porId('boton-cancelar').hidden = false;
  porId('ayuda-formulario').textContent = 'Editando «' + articulo.nombre + '».';

  mostrarPestana('catalogo');
  porId('form-articulo').scrollIntoView({ behavior: 'smooth', block: 'center' });
  porId('articulo-nombre').focus({ preventScroll: true });
  porId('articulo-nombre').select();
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

function borrarArticulo(id) {
  const articulo = buscarArticulo(id);
  if (!articulo) {
    return;
  }

  const tienePrestamoActivo = Boolean(prestamoActivoDe(id));
  const tieneHistorial = prestamosDe(id).length > 0;

  let pregunta = '¿Borrar «' + articulo.nombre + '» del catálogo?';

  if (tienePrestamoActivo) {
    pregunta += ' Tiene un préstamo activo: también se borrará ese préstamo.';
  } else if (tieneHistorial) {
    pregunta += ' También se borrará su historial de préstamos.';
  }

  if (!confirm(pregunta)) {
    return;
  }

  datos.articulos = datos.articulos.filter(function (otro) {
    return otro.id !== id;
  });
  datos.prestamos = datos.prestamos.filter(function (prestamo) {
    return prestamo.articuloId !== id;
  });

  if (idEnEdicion === id) {
    limpiarFormularioArticulo();
  }

  guardarYRefrescar();
  mostrarMensaje('Artículo borrado del catálogo.', 'exito');
}

/* 3. Préstamos y devoluciones */

function registrarPrestamo(evento) {
  evento.preventDefault();

  const articuloId = porId('prestamo-articulo').value;
  const persona = porId('prestamo-persona').value.trim();
  const fechaPrevista = porId('prestamo-fecha').value;
  const articulo = buscarArticulo(articuloId);

  if (!articulo) {
    mostrarMensaje('Selecciona un artículo disponible.', 'error');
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
    articuloId: articuloId,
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

function cargarEjemplos() {
  const ejemplos = [
    { codigo: 'LIB-001', nombre: 'Don Quijote de la Mancha', tipo: 'Libro' },
    { codigo: 'REV-001', nombre: 'Muy Interesante (n.º 512)', tipo: 'Revista' },
    { codigo: 'ORD-001', nombre: 'Portátil Lenovo aula 2', tipo: 'Ordenador' },
    { codigo: 'JUE-001', nombre: 'Ajedrez magnético', tipo: 'Juego' }
  ];

  let añadidos = 0;
  ejemplos.forEach(function (ejemplo) {
    const existe = datos.articulos.some(function (a) {
      return a.codigo.toLowerCase() === ejemplo.codigo.toLowerCase();
    });
    if (!existe) {
      datos.articulos.push({
        id: generarId(),
        codigo: ejemplo.codigo,
        nombre: ejemplo.nombre,
        tipo: ejemplo.tipo,
        estado: 'disponible'
      });
      añadidos += 1;
    }
  });

  if (añadidos === 0) {
    mostrarMensaje('Los artículos de ejemplo ya están en el catálogo.', 'exito');
    return;
  }

  guardarYRefrescar();
  mostrarMensaje('Se añadieron ' + añadidos + ' artículos de ejemplo al catálogo.', 'exito');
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
  rellenarSelectPrestamo();
  rellenarSelectHistorial();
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

function rellenarSelectPrestamo() {
  const select = porId('prestamo-articulo');
  const seleccionado = select.value;
  const disponibles = datos.articulos
    .filter(function (articulo) {
      return articulo.estado === 'disponible';
    })
    .sort(porNombre);

  let html;

  if (disponibles.length === 0) {
    html = '<option value="">No hay artículos disponibles</option>';
  } else {
    html = '<option value="">Selecciona un artículo</option>' + opcionesArticulo(disponibles);
  }

  select.innerHTML = html;

  const sigueDisponible = disponibles.some(function (articulo) {
    return articulo.id === seleccionado;
  });
  if (sigueDisponible) {
    select.value = seleccionado;
  }
}

function rellenarSelectHistorial() {
  const select = porId('historial-articulo');
  const seleccionado = select.value;
  const articulos = datos.articulos.slice().sort(porNombre);

  select.innerHTML = '<option value="">Selecciona un artículo</option>' +
    opcionesArticulo(articulos);

  const sigueExistiendo = articulos.some(function (articulo) {
    return articulo.id === seleccionado;
  });
  if (sigueExistiendo) {
    select.value = seleccionado;
  }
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
  const porVencer = activos.filter(estaPorVencer);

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

  const filtrados = datos.articulos
    .filter(function (articulo) {
      const coincideTexto =
        articulo.nombre.toLowerCase().includes(busqueda) ||
        articulo.codigo.toLowerCase().includes(busqueda);
      const coincideTipo = tipo === '' || articulo.tipo === tipo;
      return coincideTexto && coincideTipo;
    })
    .sort(porNombre);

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
    ayuda.textContent = 'Solo aparecen los artículos disponibles.';
  }
}

/* 4.5. Historial */

function renderizarHistorial() {
  const id = porId('historial-articulo').value;
  const articulo = buscarArticulo(id);
  const contenedor = porId('contenedor-historial');
  const vacio = porId('vacio-historial');
  const resumen = porId('historial-resumen');
  const cuerpo = porId('tabla-historial');

  if (!articulo) {
    cuerpo.innerHTML = '';
    contenedor.hidden = true;
    vacio.hidden = false;
    resumen.textContent = '';
    vacio.textContent = datos.articulos.length === 0
      ? 'El catálogo está vacío. Añade artículos para poder ver su historial.'
      : 'Selecciona un artículo para ver sus préstamos.';
    return;
  }

  const prestamos = prestamosDe(id).sort(function (a, b) {
    return b.fechaPrestamo.localeCompare(a.fechaPrestamo);
  });

  resumen.textContent = 'Historial de «' + articulo.nombre + '» (' + articulo.codigo + '): ' +
    (prestamos.length === 1 ? '1 préstamo.' : prestamos.length + ' préstamos.');

  if (prestamos.length === 0) {
    cuerpo.innerHTML = '';
    contenedor.hidden = true;
    vacio.hidden = false;
    vacio.textContent = 'Este artículo todavía no tiene préstamos.';
    return;
  }

  cuerpo.innerHTML = prestamos.map(function (prestamo) {
    return '<tr>' +
      '<td data-label="Persona">' + escapar(prestamo.persona) + '</td>' +
      '<td data-label="Prestado el">' + formatearFecha(prestamo.fechaPrestamo) + '</td>' +
      '<td data-label="Devolución prevista">' + formatearFecha(prestamo.fechaPrevista) + '</td>' +
      '<td data-label="Devuelto el">' + formatearFecha(prestamo.fechaDevolucion) + '</td>' +
      '<td data-label="Estado">' + etiquetaEstado(estadoPrestamo(prestamo, hoyISO())) + '</td>' +
    '</tr>';
  }).join('');

  contenedor.hidden = false;
  vacio.hidden = true;
}

/* 4.6. Pestañas */

function mostrarPestana(nombre) {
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
    editarArticulo(id);
  } else if (accion === 'borrar') {
    borrarArticulo(id);
  } else if (accion === 'historial') {
    porId('historial-articulo').value = id;
    mostrarPestana('historial');
    renderizarHistorial();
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

  const botonEjemplos = porId('boton-ejemplos');
  if (botonEjemplos) {
    botonEjemplos.addEventListener('click', cargarEjemplos);
  }

  porId('form-articulo').addEventListener('submit', guardarArticulo);
  porId('boton-cancelar').addEventListener('click', cancelarEdicion);
  porId('buscar').addEventListener('input', renderizarCatalogo);
  porId('filtro-tipo').addEventListener('change', renderizarCatalogo);
  porId('tabla-catalogo').addEventListener('click', manejarAccionCatalogo);

  porId('form-prestamo').addEventListener('submit', registrarPrestamo);
  porId('tabla-prestamos').addEventListener('click', manejarAccionPrestamos);

  porId('historial-articulo').addEventListener('change', renderizarHistorial);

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
