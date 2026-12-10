'use strict';

// Lógica pura del Historial.
// Este archivo no accede al DOM, a localStorage ni a la variable global `datos`.
// Las funciones que dependen de la fecha reciben `hoy` como parámetro.

const LIMITE_SUGERENCIAS_HISTORIAL = 8;

/**
 * Prepara un texto para comparar: minúsculas, sin tildes de vocales ni diéresis,
 * sin espacios sobrantes y con los espacios internos colapsados.
 * La ñ se conserva porque es una letra distinta de la n.
 */
function normalizarTexto(texto) {
  const valor = texto === null || texto === undefined ? '' : String(texto);

  return valor
    .toLowerCase()
    .replace(/[áàâäã]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[íìîï]/g, 'i')
    .replace(/[óòôöõ]/g, 'o')
    .replace(/[úùûü]/g, 'u')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Indica si un valor contiene el texto buscado, sin distinguir mayúsculas,
 * tildes de vocales ni espacios sobrantes. Una búsqueda vacía siempre coincide.
 */
function coincideTexto(valor, busqueda) {
  const textoBuscado = normalizarTexto(busqueda);

  if (textoBuscado === '') {
    return true;
  }

  return normalizarTexto(valor).includes(textoBuscado);
}

/**
 * Tipos únicos de todos los artículos, ordenados alfabéticamente en español.
 */
function tiposDisponibles(articulos) {
  const tipos = [];

  (articulos || []).forEach(function (articulo) {
    if (tipos.indexOf(articulo.tipo) === -1) {
      tipos.push(articulo.tipo);
    }
  });

  return tipos.sort(function (a, b) {
    return String(a).localeCompare(String(b), 'es');
  });
}

/**
 * Etiqueta de confirmación de borrado: «código - nombre».
 * Devuelve una cadena vacía si no hay artículo.
 */
function etiquetaConfirmacion(articulo) {
  if (!articulo) {
    return '';
  }

  return articulo.codigo + ' - ' + articulo.nombre;
}

/**
 * Indica si el nombre es inválido: null, undefined o cadena vacía tras trim.
 */
function esNombreVacio(nombre) {
  return nombre === null || nombre === undefined || String(nombre).trim() === '';
}

/**
 * Etiqueta visible de un artículo: «código · nombre».
 * Devuelve una cadena vacía si no hay artículo.
 */
function etiquetaArticulo(articulo) {
  if (!articulo) {
    return '';
  }

  return articulo.codigo + ' · ' + articulo.nombre;
}

/**
 * Estado actual de un préstamo para una fecha `hoy` en formato AAAA-MM-DD.
 * - Devuelto: tiene fecha de devolución.
 * - Retrasado: sin devolución y fecha prevista anterior a hoy.
 * - En curso: sin devolución y fecha prevista igual o posterior a hoy.
 */
function estadoPrestamo(prestamo, hoy) {
  if (prestamo.fechaDevolucion) {
    return 'devuelto';
  }

  if (prestamo.fechaPrevista < hoy) {
    return 'retrasado';
  }

  return 'en curso';
}

/**
 * Indica si al menos uno de los filtros del Historial tiene un valor real.
 * Los espacios sobrantes y los valores neutros no cuentan como filtro activo.
 */
function hayFiltrosActivos(filtros) {
  const valores = filtros || {};

  return ['tipo', 'estado', 'articulo', 'persona'].some(function (campo) {
    return normalizarTexto(valores[campo]) !== '';
  });
}

/* Índice interno de artículos por id. */
function crearIndiceArticulos(articulos) {
  const indice = Object.create(null);

  (articulos || []).forEach(function (articulo) {
    indice[articulo.id] = articulo;
  });

  return indice;
}

/* Ids de los artículos que aparecen en al menos un préstamo. */
function idsConHistorial(prestamos) {
  return new Set((prestamos || []).map(function (prestamo) {
    return prestamo.articuloId;
  }));
}

/**
 * Tipos de los artículos que tienen al menos un préstamo,
 * sin duplicados y ordenados alfabéticamente en español.
 */
function tiposConHistorial(articulos, prestamos) {
  const ids = idsConHistorial(prestamos);
  const tipos = [];

  (articulos || []).forEach(function (articulo) {
    if (ids.has(articulo.id) && !tipos.includes(articulo.tipo)) {
      tipos.push(articulo.tipo);
    }
  });

  return tipos.sort(function (a, b) {
    return String(a).localeCompare(String(b), 'es');
  });
}

/**
 * Artículos con al menos un préstamo, ordenados por nombre y, en empate,
 * por código. No modifica el catálogo recibido.
 */
function articulosConHistorial(articulos, prestamos) {
  const ids = idsConHistorial(prestamos);

  return (articulos || []).filter(function (articulo) {
    return ids.has(articulo.id);
  }).sort(function (a, b) {
    const porNombre = String(a.nombre).localeCompare(String(b.nombre), 'es');

    if (porNombre !== 0) {
      return porNombre;
    }

    return String(a.codigo).localeCompare(String(b.codigo), 'es');
  });
}

/**
 * Nombres únicos de las personas que aparecen en algún préstamo,
 * ordenados alfabéticamente en español. Conserva el primer nombre original.
 */
function personasConHistorial(prestamos) {
  const personas = new Map();

  (prestamos || []).forEach(function (prestamo) {
    const nombre = String(prestamo.persona === null || prestamo.persona === undefined
      ? ''
      : prestamo.persona).trim();
    const clave = normalizarTexto(nombre);

    if (clave !== '' && !personas.has(clave)) {
      personas.set(clave, nombre);
    }
  });

  return Array.from(personas.values()).sort(function (a, b) {
    return a.localeCompare(b, 'es');
  });
}

/**
 * Hasta `limite` artículos con historial cuya etiqueta «código · nombre»
 * contiene el texto buscado, sin distinguir mayúsculas, tildes ni espacios.
 */
function sugerenciasArticulosHistorial(articulos, prestamos, texto, limite) {
  const maximo = limite === undefined ? LIMITE_SUGERENCIAS_HISTORIAL : Math.max(0, limite);

  return articulosConHistorial(articulos, prestamos).filter(function (articulo) {
    return coincideTexto(etiquetaArticulo(articulo), texto);
  }).slice(0, maximo);
}

/**
 * Hasta `limite` personas con historial cuyo nombre contiene el texto buscado,
 * sin duplicados y sin distinguir mayúsculas, tildes ni espacios.
 */
function sugerenciasPersonasHistorial(prestamos, texto, limite) {
  const maximo = limite === undefined ? LIMITE_SUGERENCIAS_HISTORIAL : Math.max(0, limite);

  return personasConHistorial(prestamos).filter(function (persona) {
    return coincideTexto(persona, texto);
  }).slice(0, maximo);
}

/**
 * Devuelve los préstamos que cumplen todos los filtros activos.
 * Los filtros se combinan con Y lógico y su orden de activación es irrelevante.
 */
function filtrarHistorial(prestamos, articulos, filtros, hoy) {
  const valores = filtros || {};
  const indiceArticulos = crearIndiceArticulos(articulos);
  const predicados = [];

  if (normalizarTexto(valores.tipo) !== '') {
    const tipo = String(valores.tipo).trim();

    predicados.push(function (prestamo) {
      const articulo = indiceArticulos[prestamo.articuloId];
      return Boolean(articulo) && articulo.tipo === tipo;
    });
  }

  if (normalizarTexto(valores.estado) !== '') {
    const estado = normalizarTexto(valores.estado);

    predicados.push(function (prestamo) {
      return estadoPrestamo(prestamo, hoy) === estado;
    });
  }

  if (normalizarTexto(valores.articulo) !== '') {
    predicados.push(function (prestamo) {
      const articulo = indiceArticulos[prestamo.articuloId];
      return Boolean(articulo) && coincideTexto(etiquetaArticulo(articulo), valores.articulo);
    });
  }

  if (normalizarTexto(valores.persona) !== '') {
    predicados.push(function (prestamo) {
      return coincideTexto(prestamo.persona, valores.persona);
    });
  }

  return (prestamos || []).filter(function (prestamo) {
    return predicados.every(function (predicado) {
      return predicado(prestamo);
    });
  });
}

/**
 * Devuelve una copia ordenada del más reciente al más antiguo.
 * Los empates se resuelven por nombre de artículo, persona y código.
 */
function ordenarHistorial(prestamos, articulos) {
  const indiceArticulos = crearIndiceArticulos(articulos);

  return (prestamos || []).slice().sort(function (a, b) {
    const porFecha = String(b.fechaPrestamo).localeCompare(String(a.fechaPrestamo));

    if (porFecha !== 0) {
      return porFecha;
    }

    const articuloA = indiceArticulos[a.articuloId];
    const articuloB = indiceArticulos[b.articuloId];
    const nombreA = articuloA ? String(articuloA.nombre) : '';
    const nombreB = articuloB ? String(articuloB.nombre) : '';
    const porNombre = nombreA.localeCompare(nombreB, 'es');

    if (porNombre !== 0) {
      return porNombre;
    }

    const porPersona = String(a.persona).localeCompare(String(b.persona), 'es');

    if (porPersona !== 0) {
      return porPersona;
    }

    const codigoA = articuloA ? String(articuloA.codigo) : '';
    const codigoB = articuloB ? String(articuloB.codigo) : '';

    return codigoA.localeCompare(codigoB, 'es');
  });
}

// En Node se exportan las funciones para las pruebas; en el navegador no se hace nada.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LIMITE_SUGERENCIAS_HISTORIAL,
    normalizarTexto,
    coincideTexto,
    etiquetaArticulo,
    estadoPrestamo,
    hayFiltrosActivos,
    tiposConHistorial,
    articulosConHistorial,
    personasConHistorial,
    sugerenciasArticulosHistorial,
    sugerenciasPersonasHistorial,
    filtrarHistorial,
    ordenarHistorial,
    tiposDisponibles,
    etiquetaConfirmacion,
    esNombreVacio,
    crearIndiceArticulos,
    idsConHistorial
  };
}
