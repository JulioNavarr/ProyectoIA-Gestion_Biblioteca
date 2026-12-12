'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  protegerFormula,
  quitarMarcaFormula,
  escaparCampoCSV,
  generarCSV,
  ordenarArticulosPorNombre,
  nombreArchivoCatalogo,
  analizarCSV,
  validarFilaArticulo,
  planificarImportacion,
  textoResumenImportacion
} = require('../js/logica.js');

const BOM = String.fromCharCode(0xFEFF);
const TAB = String.fromCharCode(9);
const LF = String.fromCharCode(10);
const CR = String.fromCharCode(13);
const CRLF = CR + LF;

const CABECERA = 'Código;Nombre;Tipo';

function textoCSV(lineas, salto) {
  return lineas.join(salto === undefined ? CRLF : salto);
}

function assertNoReconocido(texto, motivo) {
  const analisis = analizarCSV(texto);

  assert.equal(analisis.reconocido, false);
  assert.equal(analisis.motivo, motivo);
  assert.deepEqual(analisis.filas, []);
}

// --- Generación del CSV ---

test('generarCSV de un catálogo vacío devuelve BOM, cabecera y CRLF final', () => {
  assert.equal(generarCSV([]), BOM + CABECERA + CRLF);
});

test('generarCSV escribe una fila por artículo y conserva el orden del catálogo', () => {
  const articulos = [
    { codigo: 'LIB-002', nombre: 'Segundo', tipo: 'Libro' },
    { codigo: 'DVD-001', nombre: 'Primero', tipo: 'DVD' }
  ];

  assert.equal(
    generarCSV(articulos),
    BOM + CABECERA + CRLF + 'LIB-002;Segundo;Libro' + CRLF + 'DVD-001;Primero;DVD' + CRLF
  );
});

test('la última línea del CSV termina en CRLF', () => {
  const csv = generarCSV([{ codigo: 'A', nombre: 'Uno', tipo: 'Otro' }]);

  assert.equal(csv.endsWith(CRLF), true);
  assert.deepEqual(csv.split(CRLF), [BOM + CABECERA, 'A;Uno;Otro', '']);
});

test('el CSV exportado no incluye la columna de estado', () => {
  const csv = generarCSV([
    { codigo: 'A', nombre: 'Uno', tipo: 'Libro', estado: 'prestado' }
  ]);
  const lineas = csv.split(CRLF);

  assert.equal(lineas[0].replace(BOM, ''), CABECERA);
  assert.equal(lineas[1].split(';').length, 3);
  assert.equal(csv.includes('estado'), false);
  assert.equal(csv.includes('prestado'), false);
});

// --- Orden de las filas ---

test('ordenarArticulosPorNombre ordena por nombre con la regla española sin mutar la entrada', () => {
  const articulos = [
    { codigo: 'Z-1', nombre: 'Zeta', tipo: 'Libro' },
    { codigo: 'A-1', nombre: 'Álvaro', tipo: 'DVD' },
    { codigo: 'a-1', nombre: 'alfa', tipo: 'Revista' }
  ];
  const copia = JSON.parse(JSON.stringify(articulos));

  const ordenados = ordenarArticulosPorNombre(articulos);

  assert.deepEqual(ordenados.map(function (articulo) {
    return articulo.nombre;
  }), ['alfa', 'Álvaro', 'Zeta']);
  assert.notEqual(ordenados, articulos);
  assert.deepEqual(articulos, copia);
});

test('ordenarArticulosPorNombre trata null y undefined como una lista vacía', () => {
  assert.deepEqual(ordenarArticulosPorNombre(null), []);
  assert.deepEqual(ordenarArticulosPorNombre(undefined), []);
});

test('generarCSV(ordenarArticulosPorNombre(lista)) escribe las filas en el orden visible', () => {
  const articulos = [
    { codigo: 'Z-1', nombre: 'Zeta', tipo: 'Libro' },
    { codigo: 'A-1', nombre: 'Álvaro', tipo: 'DVD' },
    { codigo: 'a-1', nombre: 'alfa', tipo: 'Revista' }
  ];
  const lineas = generarCSV(ordenarArticulosPorNombre(articulos)).split(CRLF);

  assert.deepEqual(lineas.slice(1, 4), [
    'a-1;alfa;Revista',
    'A-1;Álvaro;DVD',
    'Z-1;Zeta;Libro'
  ]);
});

// --- Entrecomillado en la exportación ---

test('escaparCampoCSV entrecomilla los campos con separador, comillas o saltos de línea', () => {
  assert.equal(escaparCampoCSV('A;B'), '"A;B"');
  assert.equal(escaparCampoCSV('Dice "hola"'), '"Dice ""hola"""');
  assert.equal(escaparCampoCSV('Primera' + LF + 'Segunda'), '"Primera' + LF + 'Segunda"');
  assert.equal(escaparCampoCSV('Primera' + CRLF + 'Segunda'), '"Primera' + CRLF + 'Segunda"');
  assert.equal(escaparCampoCSV('Sin cambios'), 'Sin cambios');
});

test('generarCSV entrecomilla el código y el nombre con caracteres especiales', () => {
  const csv = generarCSV([
    { codigo: 'A;B', nombre: 'Nombre "con" comillas', tipo: 'Libro' }
  ]);
  const fila = csv.split(CRLF)[1];

  assert.equal(fila, '"A;B";"Nombre ""con"" comillas";Libro');
});

test('generarCSV entrecomilla también el tipo cuando contiene caracteres especiales', () => {
  const csv = generarCSV([
    { codigo: 'A', nombre: 'Uno', tipo: 'Tipo;raro' }
  ]);

  assert.equal(csv.split(CRLF)[1], 'A;Uno;"Tipo;raro"');
});

test('un nombre con salto de línea sigue siendo una sola fila al reanalizar', () => {
  const nombre = 'Primera línea' + LF + 'Segunda línea';
  const analisis = analizarCSV(generarCSV([
    { codigo: 'A', nombre: nombre, tipo: 'Libro' }
  ]));

  assert.equal(analisis.reconocido, true);
  assert.equal(analisis.filas.length, 1);
  assert.deepEqual(analisis.filas[0], ['A', nombre, 'Libro']);
});

// --- Protección de fórmulas ---

test('protegerFormula antepone un apóstrofo a los valores que empiezan por =, +, - o @', () => {
  assert.equal(protegerFormula('=SUMA(A1)'), "'=SUMA(A1)");
  assert.equal(protegerFormula('+nombre'), "'+nombre");
  assert.equal(protegerFormula('-5'), "'-5");
  assert.equal(protegerFormula('@usuario'), "'@usuario");
  assert.equal(protegerFormula('normal'), 'normal');
});

test('quitarMarcaFormula deshace la protección de fórmulas', () => {
  assert.equal(quitarMarcaFormula("'=SUMA(A1)"), '=SUMA(A1)');
  assert.equal(quitarMarcaFormula("'+nombre"), '+nombre');
  assert.equal(quitarMarcaFormula("'-5"), '-5');
  assert.equal(quitarMarcaFormula("'@usuario"), '@usuario');
  assert.equal(quitarMarcaFormula("'texto"), "'texto");
  assert.equal(quitarMarcaFormula('normal'), 'normal');
});

test('generarCSV protege las fórmulas y el análisis permite recuperar el valor original', () => {
  const articulos = [
    { codigo: '=CODIGO', nombre: '+Nombre', tipo: 'Libro' },
    { codigo: '-CODIGO', nombre: '@Nombre', tipo: 'DVD' }
  ];
  const lineas = generarCSV(articulos).split(CRLF);

  assert.equal(lineas[1], "'=CODIGO;'+Nombre;Libro");
  assert.equal(lineas[2], "'-CODIGO;'@Nombre;DVD");

  const filas = analizarCSV(generarCSV(articulos)).filas;

  assert.deepEqual(
    filas.map(function (fila) {
      return [quitarMarcaFormula(fila[0]), quitarMarcaFormula(fila[1]), fila[2]];
    }),
    [
      ['=CODIGO', '+Nombre', 'Libro'],
      ['-CODIGO', '@Nombre', 'DVD']
    ]
  );
});

// --- Nombre del archivo ---

test('nombreArchivoCatalogo devuelve catalogo-AAAA-MM-DD.csv', () => {
  assert.equal(nombreArchivoCatalogo('2026-12-11'), 'catalogo-2026-12-11.csv');
  assert.equal(nombreArchivoCatalogo('2027-01-01'), 'catalogo-2027-01-01.csv');
});

// --- Análisis del CSV: casos válidos ---

const FILAS_ESPERADAS = [['A', 'B', 'Libro'], ['C', 'D', 'DVD']];

test('analizarCSV reconoce el BOM opcional', () => {
  const conBom = analizarCSV(textoCSV([BOM + CABECERA, 'A;B;Libro']));
  const sinBom = analizarCSV(textoCSV([CABECERA, 'A;B;Libro']));

  assert.deepEqual(conBom, { reconocido: true, motivo: null, filas: [['A', 'B', 'Libro']] });
  assert.deepEqual(sinBom, conBom);
});

test('analizarCSV acepta finales de línea CRLF, LF y CR', () => {
  const lineas = [CABECERA, 'A;B;Libro', 'C;D;DVD'];

  [CRLF, LF, CR].forEach(function (salto) {
    const analisis = analizarCSV(textoCSV(lineas, salto));

    assert.equal(analisis.reconocido, true);
    assert.deepEqual(analisis.filas, FILAS_ESPERADAS);
  });
});

test('analizarCSV recorta los espacios de cada celda de la cabecera', () => {
  const analisis = analizarCSV(textoCSV(['  Código  ; Nombre ;  Tipo ', 'A;B;Libro']));

  assert.equal(analisis.reconocido, true);
  assert.deepEqual(analisis.filas, [['A', 'B', 'Libro']]);
});

test('analizarCSV ignora las líneas vacías antes, entre medias y al final', () => {
  const texto = textoCSV([
    '   ',
    '',
    CABECERA,
    'A;B;Libro',
    TAB,
    'C;D;DVD',
    '   '
  ]);
  const analisis = analizarCSV(texto);

  assert.equal(analisis.reconocido, true);
  assert.deepEqual(analisis.filas, FILAS_ESPERADAS);
});

test('analizarCSV ignora las repeticiones exactas de la cabecera', () => {
  const texto = textoCSV([
    CABECERA,
    'A;B;Libro',
    ' Código ; Nombre ; Tipo ',
    'C;D;DVD'
  ]);
  const analisis = analizarCSV(texto);

  assert.equal(analisis.reconocido, true);
  assert.deepEqual(analisis.filas, FILAS_ESPERADAS);
});

test('analizarCSV ignora el salto de línea final', () => {
  const sinSalto = analizarCSV(textoCSV([CABECERA, 'A;B;Libro']));
  const conSalto = analizarCSV(textoCSV([CABECERA, 'A;B;Libro', '']));

  assert.deepEqual(conSalto.filas, sinSalto.filas);
});

// --- Análisis del CSV: casos inválidos ---

test('analizarCSV rechaza un archivo vacío', () => {
  assertNoReconocido('', 'vacio');
  assertNoReconocido(BOM, 'vacio');
});

test('analizarCSV rechaza un archivo sin cabecera', () => {
  assertNoReconocido(textoCSV(['   ', TAB]), 'sin-cabecera');
});

test('analizarCSV rechaza una cabecera en minúsculas o sin tildes', () => {
  assertNoReconocido(textoCSV(['código;nombre;tipo', 'A;B;Libro']), 'cabecera');
  assertNoReconocido(textoCSV(['Codigo;Nombre;Tipo', 'A;B;Libro']), 'cabecera');
});

test('analizarCSV rechaza una cabecera con dos o cuatro columnas', () => {
  assertNoReconocido(textoCSV(['Código;Nombre', 'A;B']), 'cabecera');
  assertNoReconocido(textoCSV(['Código;Nombre;Tipo;Estado', 'A;B;Libro;disponible']), 'cabecera');
});

test('analizarCSV rechaza una cabecera con otro orden', () => {
  assertNoReconocido(textoCSV(['Nombre;Código;Tipo', 'B;A;Libro']), 'cabecera');
});

test('analizarCSV rechaza un entrecomillado sin cerrar', () => {
  assertNoReconocido(textoCSV([CABECERA, '"A;B;Libro']), 'comillas');
});

test('analizarCSV rechaza un archivo cuya primera fila no es la cabecera', () => {
  assertNoReconocido(textoCSV(['A;B;Libro']), 'cabecera');
});

// --- Campos entrecomillados en el análisis ---

test('analizarCSV lee como un solo campo un valor entrecomillado con punto y coma', () => {
  const analisis = analizarCSV(textoCSV([CABECERA, '"A;B";Nombre;Libro']));

  assert.equal(analisis.reconocido, true);
  assert.deepEqual(analisis.filas, [['A;B', 'Nombre', 'Libro']]);
});

test('analizarCSV interpreta las comillas dobles escapadas', () => {
  const analisis = analizarCSV(textoCSV([CABECERA, 'A;"Dice ""hola""";Libro']));

  assert.deepEqual(analisis.filas, [['A', 'Dice "hola"', 'Libro']]);
});

test('analizarCSV mantiene como una sola fila un campo entrecomillado con salto de línea', () => {
  const conLf = analizarCSV(textoCSV([CABECERA, 'A;"Primera' + LF + 'Segunda";Libro']));
  const conCrlf = analizarCSV(textoCSV([CABECERA, 'A;"Primera' + CRLF + 'Segunda";Libro']));

  assert.equal(conLf.filas.length, 1);
  assert.deepEqual(conLf.filas[0], ['A', 'Primera' + LF + 'Segunda', 'Libro']);
  assert.equal(conCrlf.filas.length, 1);
  assert.deepEqual(conCrlf.filas[0], ['A', 'Primera' + CRLF + 'Segunda', 'Libro']);
});

test('analizarCSV devuelve las filas con dos o cuatro campos para que la validación las rechace', () => {
  const dos = analizarCSV(textoCSV([CABECERA, 'A;B']));
  const cuatro = analizarCSV(textoCSV([CABECERA, 'A;B;Libro;Extra']));

  assert.equal(dos.reconocido, true);
  assert.deepEqual(dos.filas, [['A', 'B']]);
  assert.equal(cuatro.reconocido, true);
  assert.deepEqual(cuatro.filas, [['A', 'B', 'Libro', 'Extra']]);
});

// --- Líneas con separadores ---

test('analizarCSV no confunde con línea en blanco una línea que solo tiene separadores', () => {
  const analisis = analizarCSV(textoCSV([CABECERA, ';', 'A;B;Libro']));

  assert.equal(analisis.reconocido, true);
  assert.deepEqual(analisis.filas, [['', ''], ['A', 'B', 'Libro']]);
});

// --- Ida y vuelta ---

test('analizarCSV(generarCSV(articulos)) reproduce código, nombre y tipo', () => {
  const articulos = [
    { codigo: 'LIB-001', nombre: 'Don Quijote', tipo: 'Libro' },
    { codigo: 'DVD-002', nombre: 'Nombre con ; y "comillas"', tipo: 'DVD' },
    { codigo: 'REV-003', nombre: 'Primera' + LF + 'Segunda', tipo: 'Revista' },
    { codigo: 'JUE-004', nombre: 'Ajedrez', tipo: 'Juego' }
  ];
  const analisis = analizarCSV(generarCSV(articulos));

  assert.equal(analisis.reconocido, true);
  assert.deepEqual(
    analisis.filas,
    articulos.map(function (articulo) {
      return [articulo.codigo, articulo.nombre, articulo.tipo];
    })
  );
});

// --- No mutación de las entradas ---

test('generarCSV no modifica el catálogo recibido', () => {
  const articulos = [
    { id: 'a1', codigo: '=A', nombre: 'Nombre;con;separador', tipo: 'Libro', estado: 'disponible' }
  ];
  const copia = JSON.parse(JSON.stringify(articulos));

  generarCSV(articulos);

  assert.deepEqual(articulos, copia);
});

test('analizarCSV no altera el texto y devuelve resultados independientes en cada llamada', () => {
  const texto = textoCSV([CABECERA, '"A;B";Nombre;Libro']);
  const referencia = textoCSV([CABECERA, '"A;B";Nombre;Libro']);
  const primera = analizarCSV(texto);
  const segunda = analizarCSV(texto);

  assert.equal(texto, referencia);
  assert.deepEqual(primera, segunda);
  assert.notEqual(primera.filas, segunda.filas);
  assert.notEqual(primera.filas[0], segunda.filas[0]);
});

// --- Validación de filas de importación ---

test('validarFilaArticulo rechaza filas con dos o cuatro campos', () => {
  assert.deepEqual(validarFilaArticulo(['A', 'B']), { valido: false, motivos: ['campos'] });
  assert.deepEqual(validarFilaArticulo(['A', 'B', 'Libro', 'Extra']), { valido: false, motivos: ['campos'] });
});

test('validarFilaArticulo rechaza los campos obligatorios vacíos', () => {
  assert.deepEqual(validarFilaArticulo(['', '', '']), {
    valido: false,
    motivos: ['codigo', 'nombre', 'tipo'],
    codigo: '',
    nombre: '',
    tipo: ''
  });
  assert.deepEqual(validarFilaArticulo(['   ', '   ', '   ']), {
    valido: false,
    motivos: ['codigo', 'nombre', 'tipo'],
    codigo: '',
    nombre: '',
    tipo: ''
  });
  assert.deepEqual(validarFilaArticulo(['', 'Nombre', 'Libro']).motivos, ['codigo']);
  assert.deepEqual(validarFilaArticulo(['A', '   ', 'Libro']).motivos, ['nombre']);
  assert.deepEqual(validarFilaArticulo(['A', 'Nombre', '']).motivos, ['tipo']);
});

test('validarFilaArticulo rechaza tipos no admitidos o escritos de otra forma', () => {
  ['libro', 'LIBRO', 'PDF', 'Líbro', 'Li bro', 'D VD'].forEach(function (tipo) {
    const resultado = validarFilaArticulo(['A', 'Nombre', tipo]);

    assert.equal(resultado.valido, false);
    assert.equal(resultado.motivos.indexOf('tipo') !== -1, true);
  });
});

test('validarFilaArticulo acepta los seis tipos exactos tras recortar espacios', () => {
  ['Libro', 'Revista', 'DVD', 'Ordenador', 'Juego', 'Otro'].forEach(function (tipo) {
    const resultado = validarFilaArticulo(['A', 'Nombre', '  ' + tipo + '  ']);

    assert.equal(resultado.valido, true);
    assert.equal(resultado.tipo, tipo);
  });
});

test('validarFilaArticulo acepta los límites exactos de 20 y 80 caracteres', () => {
  const resultado = validarFilaArticulo(['A'.repeat(20), 'N'.repeat(80), 'Libro']);

  assert.equal(resultado.valido, true);
  assert.deepEqual(resultado.motivos, []);
  assert.equal(resultado.codigo.length, 20);
  assert.equal(resultado.nombre.length, 80);
});

test('validarFilaArticulo rechaza un código de 21 y un nombre de 81 caracteres', () => {
  assert.deepEqual(validarFilaArticulo(['A'.repeat(21), 'N', 'Libro']).motivos, ['codigo-largo']);
  assert.deepEqual(validarFilaArticulo(['A', 'N'.repeat(81), 'Libro']).motivos, ['nombre-largo']);
  assert.deepEqual(
    validarFilaArticulo(['A'.repeat(21), 'N'.repeat(81), 'Libro']).motivos,
    ['codigo-largo', 'nombre-largo']
  );
});

test('validarFilaArticulo cuenta cada emoji como dos caracteres', () => {
  assert.equal(validarFilaArticulo(['\u{1F600}'.repeat(10), 'Nombre', 'Libro']).valido, true);
  assert.deepEqual(
    validarFilaArticulo(['\u{1F600}'.repeat(11), 'Nombre', 'Libro']).motivos,
    ['codigo-largo']
  );
  assert.equal(validarFilaArticulo(['A', '\u{1F600}'.repeat(40), 'Libro']).valido, true);
  assert.deepEqual(
    validarFilaArticulo(['A', '\u{1F600}'.repeat(41), 'Libro']).motivos,
    ['nombre-largo']
  );
});

test('validarFilaArticulo recorta los espacios del código, el nombre y el tipo', () => {
  assert.deepEqual(validarFilaArticulo(['  LIB-1  ', '  Don Quijote  ', '  Libro  ']), {
    valido: true,
    motivos: [],
    codigo: 'LIB-1',
    nombre: 'Don Quijote',
    tipo: 'Libro'
  });
});

test('validarFilaArticulo retira la marca de fórmula del código y del nombre', () => {
  const conMarca = validarFilaArticulo(["'=A", "'+Nombre", 'Libro']);

  assert.equal(conMarca.valido, true);
  assert.equal(conMarca.codigo, '=A');
  assert.equal(conMarca.nombre, '+Nombre');

  const apostrofoLiteral = validarFilaArticulo(["'texto", "'@Nombre", 'Libro']);

  assert.equal(apostrofoLiteral.codigo, "'texto");
  assert.equal(apostrofoLiteral.nombre, '@Nombre');
});

test('validarFilaArticulo devuelve todos los motivos en el orden esperado', () => {
  assert.deepEqual(
    validarFilaArticulo(['', 'N'.repeat(81), 'libro']).motivos,
    ['codigo', 'tipo', 'nombre-largo']
  );
});

// --- Planificación de la importación ---

test('planificarImportacion omite un código existente aunque cambien mayúsculas y espacios', () => {
  const existentes = [{ id: 'a1', codigo: 'LIB-001', nombre: 'Existente', tipo: 'Libro' }];
  const plan = planificarImportacion([[' lib-001 ', 'Nuevo', 'Libro']], existentes);

  assert.deepEqual(plan, { importables: [], omitidas: 1, rechazadas: 0 });
});

test('planificarImportacion conserva la primera aparición válida de un código repetido', () => {
  const plan = planificarImportacion([
    ['A', 'Primero', 'Libro'],
    ['a', 'Segundo', 'DVD']
  ], []);

  assert.deepEqual(plan, {
    importables: [{ codigo: 'A', nombre: 'Primero', tipo: 'Libro' }],
    omitidas: 1,
    rechazadas: 0
  });
});

test('planificarImportacion importa la segunda fila si la primera con ese código es inválida', () => {
  const plan = planificarImportacion([
    ['A', '', 'Libro'],
    ['A', 'Segundo', 'Libro']
  ], []);

  assert.deepEqual(plan, {
    importables: [{ codigo: 'A', nombre: 'Segundo', tipo: 'Libro' }],
    omitidas: 0,
    rechazadas: 1
  });
});

test('planificarImportacion cuenta la mezcla de importables, omitidas y rechazadas', () => {
  const existentes = [{ codigo: 'EXISTE-1' }];
  const plan = planificarImportacion([
    ['NUEVO-1', 'Uno', 'Libro'],
    ['EXISTE-1', 'Duplicado del catálogo', 'Libro'],
    ['nuevo-1', 'Duplicado del archivo', 'DVD'],
    ['SIN-TIPO', 'Tres', 'libro'],
    ['', 'Cuatro', 'Libro'],
    ['NUEVO-2', 'Cinco', 'DVD']
  ], existentes);

  assert.deepEqual(plan, {
    importables: [
      { codigo: 'NUEVO-1', nombre: 'Uno', tipo: 'Libro' },
      { codigo: 'NUEVO-2', nombre: 'Cinco', tipo: 'DVD' }
    ],
    omitidas: 2,
    rechazadas: 2
  });
});

test('planificarImportacion cuenta como rechazadas todas las filas inválidas', () => {
  const plan = planificarImportacion([
    ['A', 'B'],
    ['', 'Nombre', 'Libro'],
    ['A', 'Nombre', 'libro']
  ], []);

  assert.deepEqual(plan, { importables: [], omitidas: 0, rechazadas: 3 });
});

test('planificarImportacion cuenta como omitidas todas las filas duplicadas del catálogo', () => {
  const existentes = [{ codigo: 'A' }, { codigo: 'B' }];
  const plan = planificarImportacion([
    ['A', 'Uno', 'Libro'],
    ['b', 'Dos', 'DVD']
  ], existentes);

  assert.deepEqual(plan, { importables: [], omitidas: 2, rechazadas: 0 });
});

test('planificarImportacion con un archivo solo de cabecera no importa nada', () => {
  assert.deepEqual(planificarImportacion([], []), { importables: [], omitidas: 0, rechazadas: 0 });
});

test('planificarImportacion carga todos los artículos válidos sobre un catálogo vacío', () => {
  const plan = planificarImportacion([
    ['A', 'Uno', 'Libro'],
    ['B', 'Dos', 'DVD']
  ], []);

  assert.deepEqual(plan.importables, [
    { codigo: 'A', nombre: 'Uno', tipo: 'Libro' },
    { codigo: 'B', nombre: 'Dos', tipo: 'DVD' }
  ]);
  assert.equal(plan.omitidas, 0);
  assert.equal(plan.rechazadas, 0);
});

test('planificarImportacion no modifica las filas ni el catálogo recibidos', () => {
  const filas = [[' A ', 'Uno', 'Libro'], ['B', 'Dos', 'DVD']];
  const existentes = [{ id: 'a1', codigo: 'EXISTE', nombre: 'Existente', tipo: 'Libro' }];
  const copiaFilas = JSON.parse(JSON.stringify(filas));
  const copiaExistentes = JSON.parse(JSON.stringify(existentes));

  planificarImportacion(filas, existentes);

  assert.deepEqual(filas, copiaFilas);
  assert.deepEqual(existentes, copiaExistentes);
});

// --- Resumen de la importación ---

test('textoResumenImportacion usa el singular en los tres contadores del resumen previo', () => {
  const plan = { importables: [{ codigo: 'A' }], omitidas: 1, rechazadas: 1 };

  assert.equal(
    textoResumenImportacion(plan, 'previo'),
    'Se importará 1 artículo · 1 omitido por duplicado · 1 rechazado'
  );
});

test('textoResumenImportacion usa el plural en los tres contadores del resumen previo', () => {
  const plan = { importables: [{}, {}, {}], omitidas: 2, rechazadas: 3 };

  assert.equal(
    textoResumenImportacion(plan, 'previo'),
    'Se importarán 3 artículos · 2 omitidos por duplicado · 3 rechazados'
  );
});

test('textoResumenImportacion usa el participio en el resumen final', () => {
  assert.equal(
    textoResumenImportacion({ importables: [{}], omitidas: 1, rechazadas: 0 }, 'final'),
    '1 artículo importado · 1 omitido por duplicado · 0 rechazados'
  );
  assert.equal(
    textoResumenImportacion({ importables: [{}, {}], omitidas: 0, rechazadas: 2 }, 'final'),
    '2 artículos importados · 0 omitidos por duplicado · 2 rechazados'
  );
});

test('textoResumenImportacion muestra los ceros en el resumen previo y final', () => {
  const cero = { importables: [], omitidas: 0, rechazadas: 0 };

  assert.equal(
    textoResumenImportacion(cero, 'previo'),
    'Se importarán 0 artículos · 0 omitidos por duplicado · 0 rechazados'
  );
  assert.equal(
    textoResumenImportacion(cero, 'final'),
    '0 artículos importados · 0 omitidos por duplicado · 0 rechazados'
  );
});
