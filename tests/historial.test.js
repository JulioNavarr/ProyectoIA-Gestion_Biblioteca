'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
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
  ordenarHistorial
} = require('../js/logica.js');

const HOY = '2026-12-10';

const ARTICULOS = [
  { id: 'a1', codigo: 'LIB-001', nombre: 'Don Quijote', tipo: 'Libro' },
  { id: 'a2', codigo: 'LIB-002', nombre: 'El Señor de los Anillos', tipo: 'Libro' },
  { id: 'a3', codigo: 'DVD-001', nombre: 'Película de prueba', tipo: 'DVD' },
  { id: 'a4', codigo: 'JUE-001', nombre: 'Ajedrez', tipo: 'Juego' },
  { id: 'a5', codigo: 'REV-001', nombre: 'Revista sin préstamos', tipo: 'Revista' },
  { id: 'a6', codigo: 'LIB-003', nombre: 'Don Quijote', tipo: 'Libro' }
];

const PRESTAMOS = [
  { id: 'p1', articuloId: 'a1', persona: 'José García', fechaPrestamo: '2026-12-01', fechaPrevista: '2026-12-15', fechaDevolucion: null },
  { id: 'p2', articuloId: 'a2', persona: 'Ana López', fechaPrestamo: '2026-12-05', fechaPrevista: '2026-12-09', fechaDevolucion: null },
  { id: 'p3', articuloId: 'a3', persona: 'José García', fechaPrestamo: '2026-12-03', fechaPrevista: '2026-12-10', fechaDevolucion: null },
  { id: 'p4', articuloId: 'a4', persona: 'Marta Ruiz', fechaPrestamo: '2026-11-20', fechaPrevista: '2026-11-27', fechaDevolucion: '2026-11-26' },
  { id: 'p5', articuloId: 'a1', persona: 'Ana López', fechaPrestamo: '2026-12-05', fechaPrevista: '2026-12-20', fechaDevolucion: null }
];

test('normalizarTexto convierte a minúsculas, recorta y colapsa espacios', () => {
  assert.equal(normalizarTexto('  Película  '), 'pelicula');
  assert.equal(normalizarTexto('  El   Señor   de los Anillos '), 'el señor de los anillos');
});

test('normalizarTexto elimina tildes y diéresis de las vocales', () => {
  assert.equal(normalizarTexto('ÁÉÍÓÚÜ'), 'aeiouu');
  assert.equal(normalizarTexto('pingüino'), 'pinguino');
});

test('normalizarTexto conserva la ñ como letra distinta', () => {
  assert.equal(normalizarTexto('Año'), 'año');
  assert.notEqual(normalizarTexto('Año'), normalizarTexto('Ano'));
});

test('normalizarTexto trata valores vacíos o ausentes como cadena vacía', () => {
  assert.equal(normalizarTexto(''), '');
  assert.equal(normalizarTexto('   '), '');
  assert.equal(normalizarTexto(null), '');
  assert.equal(normalizarTexto(undefined), '');
});

test('normalizarTexto admite números', () => {
  assert.equal(normalizarTexto(123), '123');
});

test('coincideTexto ignora mayúsculas, tildes y espacios sobrantes', () => {
  assert.equal(coincideTexto('José', 'jose'), true);
  assert.equal(coincideTexto('Película', 'PELICULA'), true);
  assert.equal(coincideTexto('  El   Señor  ', 'señor'), true);
});

test('coincideTexto devuelve verdadero con búsqueda vacía', () => {
  assert.equal(coincideTexto('cualquier cosa', ''), true);
  assert.equal(coincideTexto('cualquier cosa', '   '), true);
});

test('coincideTexto devuelve falso cuando no hay coincidencia', () => {
  assert.equal(coincideTexto('Libro de historia', 'matemáticas'), false);
  assert.equal(coincideTexto('Año', 'ano'), false);
});

test('el límite de sugerencias del historial es ocho', () => {
  assert.equal(LIMITE_SUGERENCIAS_HISTORIAL, 8);
});

test('etiquetaArticulo une código y nombre con un punto medio', () => {
  assert.equal(etiquetaArticulo({ codigo: 'LIB-001', nombre: 'Don Quijote' }), 'LIB-001 · Don Quijote');
  assert.equal(etiquetaArticulo(null), '');
});

test('estadoPrestamo distingue devuelto, retrasado y en curso', () => {
  assert.equal(estadoPrestamo({ fechaPrevista: '2026-12-01', fechaDevolucion: '2026-12-02' }, HOY), 'devuelto');
  assert.equal(estadoPrestamo({ fechaPrevista: '2026-12-09', fechaDevolucion: null }, HOY), 'retrasado');
  assert.equal(estadoPrestamo({ fechaPrevista: '2026-12-10', fechaDevolucion: null }, HOY), 'en curso');
  assert.equal(estadoPrestamo({ fechaPrevista: '2026-12-11', fechaDevolucion: null }, HOY), 'en curso');
});

test('estadoPrestamo calcula los estados del historial de prueba', () => {
  assert.deepEqual(
    PRESTAMOS.map(function (prestamo) {
      return [prestamo.id, estadoPrestamo(prestamo, HOY)];
    }),
    [
      ['p1', 'en curso'],
      ['p2', 'retrasado'],
      ['p3', 'en curso'],
      ['p4', 'devuelto'],
      ['p5', 'en curso']
    ]
  );
});

test('hayFiltrosActivos es falso con todos los filtros neutros o vacíos', () => {
  assert.equal(hayFiltrosActivos({ tipo: '', estado: '', articulo: '', persona: '' }), false);
  assert.equal(hayFiltrosActivos({ tipo: '  ', estado: '', articulo: '   ', persona: '' }), false);
});

test('hayFiltrosActivos es verdadero si cualquier filtro tiene valor', () => {
  assert.equal(hayFiltrosActivos({ tipo: 'Libro', estado: '', articulo: '', persona: '' }), true);
  assert.equal(hayFiltrosActivos({ tipo: '', estado: 'retrasado', articulo: '', persona: '' }), true);
  assert.equal(hayFiltrosActivos({ tipo: '', estado: '', articulo: 'quijote', persona: '' }), true);
  assert.equal(hayFiltrosActivos({ tipo: '', estado: '', articulo: '', persona: 'Ana' }), true);
});

test('tiposConHistorial solo devuelve tipos con préstamos, ordenados en español', () => {
  assert.deepEqual(tiposConHistorial(ARTICULOS, PRESTAMOS), ['DVD', 'Juego', 'Libro']);
  assert.deepEqual(tiposConHistorial(ARTICULOS, []), []);
});

test('articulosConHistorial excluye artículos sin préstamos y ordena por nombre y código', () => {
  assert.deepEqual(
    articulosConHistorial(ARTICULOS, PRESTAMOS).map(function (articulo) { return articulo.id; }),
    ['a4', 'a1', 'a2', 'a3']
  );

  const mismoNombre = [
    { id: 'b2', codigo: 'LIB-002', nombre: 'Mismo título', tipo: 'Libro' },
    { id: 'b1', codigo: 'LIB-001', nombre: 'Mismo título', tipo: 'Libro' }
  ];
  const prestamos = [{ articuloId: 'b2' }, { articuloId: 'b1' }];

  assert.deepEqual(
    articulosConHistorial(mismoNombre, prestamos).map(function (articulo) { return articulo.id; }),
    ['b1', 'b2']
  );
});

test('personasConHistorial devuelve nombres únicos y ordenados', () => {
  assert.deepEqual(personasConHistorial(PRESTAMOS), ['Ana López', 'José García', 'Marta Ruiz']);
  assert.deepEqual(personasConHistorial([]), []);
});

test('personasConHistorial no duplica nombres con distinta tilde o espaciado', () => {
  const prestamos = [
    { persona: ' José García ' },
    { persona: 'Jose Garcia' },
    { persona: 'Ana' }
  ];

  assert.deepEqual(personasConHistorial(prestamos), ['Ana', 'José García']);
});

test('sugerenciasArticulosHistorial busca por código, nombre y etiqueta completa', () => {
  const ids = function (texto) {
    return sugerenciasArticulosHistorial(ARTICULOS, PRESTAMOS, texto, 8)
      .map(function (articulo) { return articulo.id; });
  };

  assert.deepEqual(ids('dvd'), ['a3']);
  assert.deepEqual(ids('quijote'), ['a1']);
  assert.deepEqual(ids('LIB-001 · Don Quijote'), ['a1']);
  assert.deepEqual(ids('pelicula'), ['a3']);
  assert.deepEqual(ids('zzz'), []);
});

test('sugerenciasArticulosHistorial respeta el límite y excluye artículos sin préstamos', () => {
  const articulos = Array.from({ length: 12 }, function (_, indice) {
    return {
      id: 'x' + indice,
      codigo: 'COD-' + String(indice).padStart(3, '0'),
      nombre: 'Artículo ' + indice,
      tipo: 'Libro'
    };
  });
  const prestamos = articulos.map(function (articulo) {
    return { articuloId: articulo.id };
  });

  assert.equal(sugerenciasArticulosHistorial(articulos, prestamos, '', 8).length, 8);
  assert.equal(sugerenciasArticulosHistorial(articulos, prestamos, '', 3).length, 3);
  assert.deepEqual(
    sugerenciasArticulosHistorial(ARTICULOS, PRESTAMOS, 'revista', 8),
    []
  );
});

test('sugerenciasPersonasHistorial busca con tildes y sin duplicados', () => {
  assert.deepEqual(sugerenciasPersonasHistorial(PRESTAMOS, 'jose', 8), ['José García']);
  assert.deepEqual(sugerenciasPersonasHistorial(PRESTAMOS, 'ana', 8), ['Ana López']);
  assert.deepEqual(sugerenciasPersonasHistorial(PRESTAMOS, 'zzz', 8), []);
});

test('sugerenciasPersonasHistorial respeta el límite de ocho', () => {
  const prestamos = Array.from({ length: 12 }, function (_, indice) {
    return { persona: 'Persona ' + String(indice).padStart(2, '0') };
  });

  assert.equal(sugerenciasPersonasHistorial(prestamos, '', 8).length, 8);
  assert.equal(sugerenciasPersonasHistorial(prestamos, '', 3).length, 3);
});

const FILTROS_VACIOS = { tipo: '', estado: '', articulo: '', persona: '' };

function idsFiltrados(filtros) {
  return filtrarHistorial(PRESTAMOS, ARTICULOS, Object.assign({}, FILTROS_VACIOS, filtros), HOY)
    .map(function (prestamo) { return prestamo.id; });
}

test('filtrarHistorial aplica cada filtro por separado', () => {
  assert.deepEqual(idsFiltrados({ tipo: 'DVD' }), ['p3']);
  assert.deepEqual(idsFiltrados({ estado: 'retrasado' }), ['p2']);
  assert.deepEqual(idsFiltrados({ estado: 'devuelto' }), ['p4']);
  assert.deepEqual(idsFiltrados({ estado: 'en curso' }), ['p1', 'p3', 'p5']);
  assert.deepEqual(idsFiltrados({ articulo: 'LIB-001' }), ['p1', 'p5']);
  assert.deepEqual(idsFiltrados({ articulo: 'quijote' }), ['p1', 'p5']);
  assert.deepEqual(idsFiltrados({ persona: 'jose' }), ['p1', 'p3']);
});

test('filtrarHistorial combina los filtros con Y lógico e ignora el orden de activación', () => {
  const filtros = { tipo: 'Libro', estado: 'en curso', articulo: 'quijote', persona: 'ana' };
  const otroOrden = { persona: 'ana', articulo: 'quijote', estado: 'en curso', tipo: 'Libro' };

  assert.deepEqual(idsFiltrados(filtros), ['p5']);
  assert.deepEqual(idsFiltrados(otroOrden), ['p5']);
});

test('filtrarHistorial devuelve vacío sin coincidencias y trata espacios como vacío', () => {
  assert.deepEqual(idsFiltrados({ tipo: 'Revista' }), []);
  assert.deepEqual(idsFiltrados({ articulo: 'no existe' }), []);
  assert.deepEqual(idsFiltrados({ persona: '   ' }), ['p1', 'p2', 'p3', 'p4', 'p5']);
});

test('filtrarHistorial incluye préstamos de artículos borrados en la vista y en estado o persona', () => {
  const articulos = [{ id: 'a1', codigo: 'LIB-001', nombre: 'Libro', tipo: 'Libro' }];
  const prestamos = [
    { id: 'p1', articuloId: 'a1', persona: 'Ana', fechaPrevista: '2026-12-20', fechaDevolucion: null },
    { id: 'p2', articuloId: 'borrado', persona: 'Luis', fechaPrevista: '2026-12-20', fechaDevolucion: null }
  ];
  const ids = function (filtros) {
    return filtrarHistorial(prestamos, articulos, Object.assign({}, FILTROS_VACIOS, filtros), HOY)
      .map(function (prestamo) { return prestamo.id; });
  };

  assert.deepEqual(ids({}), ['p1', 'p2']);
  assert.deepEqual(ids({ estado: 'en curso' }), ['p1', 'p2']);
  assert.deepEqual(ids({ persona: 'luis' }), ['p2']);
  assert.deepEqual(ids({ tipo: 'Libro' }), ['p1']);
  assert.deepEqual(ids({ articulo: 'LIB' }), ['p1']);
});

test('filtrarHistorial no modifica el array original', () => {
  const copia = PRESTAMOS.slice();
  filtrarHistorial(PRESTAMOS, ARTICULOS, { tipo: 'Libro', estado: '', articulo: '', persona: '' }, HOY);
  assert.deepEqual(PRESTAMOS, copia);
});

test('ordenarHistorial ordena por fecha descendente y desempata por artículo y persona', () => {
  assert.deepEqual(
    ordenarHistorial(PRESTAMOS, ARTICULOS).map(function (prestamo) { return prestamo.id; }),
    ['p5', 'p2', 'p3', 'p1', 'p4']
  );

  const articulos = [
    { id: 'a1', codigo: 'LIB-001', nombre: 'Mismo título', tipo: 'Libro' },
    { id: 'a2', codigo: 'LIB-002', nombre: 'Mismo título', tipo: 'Libro' }
  ];
  const prestamos = [
    { id: 'p1', articuloId: 'a2', persona: 'Zoe', fechaPrestamo: '2026-12-01' },
    { id: 'p2', articuloId: 'a1', persona: 'Ana', fechaPrestamo: '2026-12-01' }
  ];

  assert.deepEqual(
    ordenarHistorial(prestamos, articulos).map(function (prestamo) { return prestamo.id; }),
    ['p2', 'p1']
  );
});

test('ordenarHistorial no modifica el array original', () => {
  const copia = PRESTAMOS.slice();
  ordenarHistorial(PRESTAMOS, ARTICULOS);
  assert.deepEqual(PRESTAMOS, copia);
});
