'use strict';

// Lógica pura del Historial.
// Este archivo no accede al DOM, a localStorage ni a la variable global `datos`.
// Las funciones que dependen de la fecha reciben `hoy` como parámetro.

const LIMITE_SUGERENCIAS_HISTORIAL = 8;

// Tipos admitidos del formulario de artículo, en el mismo orden que index.html.
const TIPOS_ARTICULO = ['Libro', 'Revista', 'DVD', 'Ordenador', 'Juego', 'Otro'];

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
 * Devuelve una copia del catálogo ordenada por nombre con la regla local
 * española. No modifica la lista recibida; null y undefined se tratan como
 * una lista vacía.
 */
function ordenarArticulosPorNombre(articulos) {
  return (articulos || []).slice().sort(function (a, b) {
    return String(a.nombre).localeCompare(String(b.nombre), 'es');
  });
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

// --- Importación y exportación del catálogo en CSV ---

/**
 * Antepone un apóstrofo a un texto que empieza por `=`, `+`, `-` o `@`
 * para que una hoja de cálculo no lo interprete como fórmula.
 */
function protegerFormula(valor) {
  const texto = String(valor);

  if (/^[=+\-@]/.test(texto)) {
    return "'" + texto;
  }

  return texto;
}

/**
 * Retira un único apóstrofo inicial cuando va seguido de `=`, `+`, `-` o `@`,
 * deshaciendo la protección de las fórmulas al importar.
 */
function quitarMarcaFormula(valor) {
  const texto = String(valor);

  if (texto.length >= 2 && texto[0] === "'" && '=+-@'.indexOf(texto[1]) !== -1) {
    return texto.slice(1);
  }

  return texto;
}

/**
 * Entrecomilla un campo cuando contiene `;`, comillas dobles, CR o LF,
 * duplicando las comillas dobles internas.
 */
function escaparCampoCSV(valor) {
  const texto = String(valor);

  if (/[;"\r\n]/.test(texto)) {
    return '"' + texto.replace(/"/g, '""') + '"';
  }

  return texto;
}

/**
 * Genera el CSV completo del catálogo: BOM, cabecera exacta, una fila por
 * artículo en el orden recibido, separador `;`, CRLF al final de cada línea
 * (incluida la última) y sin columna de estado. No modifica el catálogo.
 */
function generarCSV(articulos) {
  const lineas = ['Código;Nombre;Tipo'];

  (articulos || []).forEach(function (articulo) {
    const codigo = escaparCampoCSV(protegerFormula(String(articulo.codigo)));
    const nombre = escaparCampoCSV(protegerFormula(String(articulo.nombre)));
    const tipo = escaparCampoCSV(String(articulo.tipo));

    lineas.push(codigo + ';' + nombre + ';' + tipo);
  });

  return '\uFEFF' + lineas.join('\r\n') + '\r\n';
}

/**
 * Nombre del archivo exportado a partir de una fecha `AAAA-MM-DD`.
 */
function nombreArchivoCatalogo(hoy) {
  return 'catalogo-' + hoy + '.csv';
}

/**
 * Analiza el texto completo de un CSV de catálogo recorriéndolo carácter a
 * carácter para respetar `;`, comillas dobles y saltos de línea dentro de
 * campos entrecomillados. Reconoce BOM, CRLF/LF/CR, líneas vacías y cabeceras
 * repetidas. Devuelve `{ reconocido, motivo, filas }`: cuando no se reconoce,
 * `motivo` es `'vacio'`, `'sin-cabecera'`, `'cabecera'` o `'comillas'` y
 * `filas` está vacío; cuando se reconoce, `motivo` es `null` y `filas` contiene
 * las filas de datos como arrays de campos sin interpretar. No recorta los
 * campos de las filas de datos (eso lo hace la validación).
 */
function analizarCSV(texto) {
  let valor = texto === null || texto === undefined ? '' : String(texto);

  if (valor.charAt(0) === '\uFEFF') {
    valor = valor.slice(1);
  }

  if (valor === '') {
    return { reconocido: false, motivo: 'vacio', filas: [] };
  }

  const filas = [];
  let campos = [];
  let campo = '';
  let entreComillas = false;
  let hayContenido = false;
  let i = 0;

  while (i < valor.length) {
    const c = valor[i];

    if (entreComillas) {
      if (c === '"') {
        if (valor[i + 1] === '"') {
          campo += '"';
          i += 2;
        } else {
          entreComillas = false;
          i += 1;
        }
      } else {
        campo += c;
        i += 1;
      }
    } else if (c === '"' && campo === '') {
      entreComillas = true;
      hayContenido = true;
      i += 1;
    } else if (c === ';') {
      campos.push(campo);
      campo = '';
      hayContenido = true;
      i += 1;
    } else if (c === '\r' || c === '\n') {
      if (hayContenido) {
        campos.push(campo);
        filas.push(campos);
      }

      campos = [];
      campo = '';
      hayContenido = false;

      if (c === '\r' && valor[i + 1] === '\n') {
        i += 1;
      }

      i += 1;
    } else {
      if (c !== ' ' && c !== '\t') {
        hayContenido = true;
      }

      campo += c;
      i += 1;
    }
  }

  if (entreComillas) {
    return { reconocido: false, motivo: 'comillas', filas: [] };
  }

  if (hayContenido) {
    campos.push(campo);
    filas.push(campos);
  }

  if (filas.length === 0) {
    return { reconocido: false, motivo: 'sin-cabecera', filas: [] };
  }

  const cabecera = filas[0].map(function (celda) {
    return celda.trim();
  });

  if (cabecera.length !== 3 ||
      cabecera[0] !== 'Código' ||
      cabecera[1] !== 'Nombre' ||
      cabecera[2] !== 'Tipo') {
    return { reconocido: false, motivo: 'cabecera', filas: [] };
  }

  const datos = filas.slice(1).filter(function (fila) {
    const recortada = fila.map(function (celda) {
      return celda.trim();
    });

    return !(recortada.length === cabecera.length &&
      recortada[0] === cabecera[0] &&
      recortada[1] === cabecera[1] &&
      recortada[2] === cabecera[2]);
  });

  return { reconocido: true, motivo: null, filas: datos };
}

// --- Validación y planificación de la importación ---

/* Clave de comparación de códigos: recortada y en minúsculas. */
function normalizarCodigoImportacion(codigo) {
  return String(codigo).trim().toLowerCase();
}

/**
 * Valida una fila del CSV de importación según RF-9. Exige exactamente tres
 * campos, recorta los espacios sobrantes, retira la marca de fórmula, comprueba
 * los campos obligatorios, la coincidencia exacta del tipo con uno de los seis
 * admitidos y las longitudes máximas (20 para el código y 80 para el nombre,
 * medidas con `String(valor).length`, de modo que un emoji cuenta como dos).
 * Devuelve `{ valido, motivos, codigo, nombre, tipo }`. Cuando el número de
 * campos no es tres, devuelve solo `{ valido: false, motivos: ['campos'] }`.
 */
function validarFilaArticulo(fila) {
  if (!Array.isArray(fila) || fila.length !== 3) {
    return { valido: false, motivos: ['campos'] };
  }

  const codigo = quitarMarcaFormula(String(fila[0]).trim());
  const nombre = quitarMarcaFormula(String(fila[1]).trim());
  const tipo = quitarMarcaFormula(String(fila[2]).trim());
  const motivos = [];

  if (codigo === '') {
    motivos.push('codigo');
  }

  if (esNombreVacio(nombre)) {
    motivos.push('nombre');
  }

  if (TIPOS_ARTICULO.indexOf(tipo) === -1) {
    motivos.push('tipo');
  }

  if (String(codigo).length > 20) {
    motivos.push('codigo-largo');
  }

  if (String(nombre).length > 80) {
    motivos.push('nombre-largo');
  }

  if (motivos.length > 0) {
    return { valido: false, motivos, codigo, nombre, tipo };
  }

  return { valido: true, motivos: [], codigo, nombre, tipo };
}

/**
 * Planifica la importación: valida primero cada fila y solo después comprueba
 * los duplicados contra el catálogo existente y contra los códigos ya aceptados
 * del propio archivo, sin distinguir mayúsculas de minúsculas. Conserva la
 * primera aparición válida; una fila rechazada no reserva su código. Devuelve
 * `{ importables, omitidas, rechazadas }`, con `importables` como lista de
 * `{ codigo, nombre, tipo }` ya recortados. No modifica las entradas.
 */
function planificarImportacion(filas, articulosExistentes) {
  const existentes = new Set((articulosExistentes || []).map(function (articulo) {
    return normalizarCodigoImportacion(articulo.codigo);
  }));
  const aceptados = new Set();
  const importables = [];
  let omitidas = 0;
  let rechazadas = 0;

  (filas || []).forEach(function (fila) {
    const resultado = validarFilaArticulo(fila);

    if (!resultado.valido) {
      rechazadas += 1;
      return;
    }

    const clave = normalizarCodigoImportacion(resultado.codigo);

    if (existentes.has(clave) || aceptados.has(clave)) {
      omitidas += 1;
      return;
    }

    aceptados.add(clave);
    importables.push({
      codigo: resultado.codigo,
      nombre: resultado.nombre,
      tipo: resultado.tipo
    });
  });

  return { importables, omitidas, rechazadas };
}

/**
 * Texto en español del resumen de importación. `momento` es `'previo'` para el
 * resumen que se muestra antes de confirmar o `'final'` para el resultado. Con
 * `'previo'` usa «Se importará/Se importarán»; con `'final'` usa
 * «… artículo(s) importado(s)». Incluye siempre los tres contadores con el
 * singular y el plural correctos.
 */
function textoResumenImportacion(plan, momento) {
  const total = plan && Array.isArray(plan.importables) ? plan.importables.length : 0;
  const omitidas = plan && plan.omitidas ? plan.omitidas : 0;
  const rechazadas = plan && plan.rechazadas ? plan.rechazadas : 0;

  const articulos = total === 1 ? 'artículo' : 'artículos';
  const omitido = omitidas === 1 ? 'omitido' : 'omitidos';
  const rechazado = rechazadas === 1 ? 'rechazado' : 'rechazados';
  const contadores = omitidas + ' ' + omitido + ' por duplicado · ' +
    rechazadas + ' ' + rechazado;

  if (momento === 'previo') {
    const verbo = total === 1 ? 'Se importará' : 'Se importarán';

    return verbo + ' ' + total + ' ' + articulos + ' · ' + contadores;
  }

  const participio = total === 1 ? 'importado' : 'importados';

  return total + ' ' + articulos + ' ' + participio + ' · ' + contadores;
}

// En Node se exportan las funciones para las pruebas; en el navegador no se hace nada.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LIMITE_SUGERENCIAS_HISTORIAL,
    TIPOS_ARTICULO,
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
    ordenarArticulosPorNombre,
    crearIndiceArticulos,
    idsConHistorial,
    protegerFormula,
    quitarMarcaFormula,
    escaparCampoCSV,
    generarCSV,
    nombreArchivoCatalogo,
    analizarCSV,
    validarFilaArticulo,
    planificarImportacion,
    textoResumenImportacion
  };
}
