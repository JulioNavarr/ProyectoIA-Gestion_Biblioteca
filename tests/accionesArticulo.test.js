'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  tiposDisponibles,
  etiquetaConfirmacion,
  esNombreVacio,
  crearIndiceArticulos,
  etiquetaArticulo,
  idsConHistorial
} = require('../js/logica.js');

test('tiposDisponibles devuelve los tipos únicos ordenados alfabéticamente en español', () => {
  assert.deepEqual(tiposDisponibles([]), []);
  assert.deepEqual(tiposDisponibles([{ tipo: 'Libro' }, { tipo: 'DVD' }, { tipo: 'Libro' }]), ['DVD', 'Libro']);
});

test('etiquetaConfirmacion construye «código - nombre» y devuelve cadena vacía sin artículo', () => {
  assert.equal(etiquetaConfirmacion({ codigo: 'COD-1', nombre: 'Título' }), 'COD-1 - Título');
  assert.equal(etiquetaConfirmacion(null), '');
  assert.equal(etiquetaConfirmacion(undefined), '');
});

test('esNombreVacio devuelve true para cadenas vacías o ausentes y false para nombres válidos', () => {
  assert.equal(esNombreVacio(''), true);
  assert.equal(esNombreVacio('   '), true);
  assert.equal(esNombreVacio(null), true);
  assert.equal(esNombreVacio(undefined), true);
  assert.equal(esNombreVacio('X'), false);
  assert.equal(esNombreVacio('  Ana  '), false);
});

test('crearIndiceArticulos indexa los artículos por id', () => {
  const articulos = [
    { id: 'a1', codigo: 'LIB-001', nombre: 'Don Quijote', tipo: 'Libro' },
    { id: 'a2', codigo: 'DVD-001', nombre: 'Película', tipo: 'DVD' }
  ];

  const indice = crearIndiceArticulos(articulos);

  assert.equal(indice['a1'].nombre, 'Don Quijote');
  assert.equal(indice['a2'].codigo, 'DVD-001');
  assert.equal(indice['inexistente'], undefined);
});

test('etiquetaArticulo devuelve «código · nombre» y cadena vacía sin artículo', () => {
  assert.equal(etiquetaArticulo({ codigo: 'LIB-001', nombre: 'Don Quijote' }), 'LIB-001 · Don Quijote');
  assert.equal(etiquetaArticulo(null), '');
});

test('idsConHistorial devuelve los ids de los artículos con al menos un préstamo', () => {
  const prestamos = [
    { id: 'p1', articuloId: 'a1' },
    { id: 'p2', articuloId: 'a2' },
    { id: 'p3', articuloId: 'a1' }
  ];

  assert.deepEqual(Array.from(idsConHistorial(prestamos)).sort(), ['a1', 'a2']);
  assert.deepEqual(Array.from(idsConHistorial([])), []);
});
