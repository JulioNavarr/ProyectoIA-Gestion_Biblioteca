'use strict';

/* Acceso a localStorage. La lógica de la aplicación está en app.js. */

const CLAVE_ALMACENAMIENTO = 'biblioteca-prestamos';
const CLAVE_TEMA = 'biblioteca-tema';

/* Devuelve el tema guardado; por defecto, 'claro'. */
function cargarTema() {
  try {
    const tema = localStorage.getItem(CLAVE_TEMA);
    return tema === 'oscuro' ? 'oscuro' : 'claro';
  } catch (error) {
    console.error('No se pudo leer el tema guardado:', error);
    return 'claro';
  }
}

/* Guarda la preferencia de tema. Devuelve false si falla localStorage. */
function guardarTema(tema) {
  const valor = tema === 'oscuro' ? 'oscuro' : 'claro';

  try {
    localStorage.setItem(CLAVE_TEMA, valor);
    return true;
  } catch (error) {
    console.error('No se pudo guardar el tema:', error);
    return false;
  }
}

/* Devuelve los datos guardados o una biblioteca vacía si no hay o están dañados. */
function cargarDatos() {
  const vacios = { articulos: [], prestamos: [] };
  let contenido;

  try {
    contenido = localStorage.getItem(CLAVE_ALMACENAMIENTO);
  } catch (error) {
    console.error('No se pudo leer localStorage:', error);
    return vacios;
  }

  if (!contenido) {
    return vacios;
  }

  try {
    const datos = JSON.parse(contenido);
    return {
      articulos: Array.isArray(datos.articulos) ? datos.articulos : [],
      prestamos: Array.isArray(datos.prestamos) ? datos.prestamos : []
    };
  } catch (error) {
    console.error('Los datos guardados están dañados:', error);
    return vacios;
  }
}

/* Guarda todos los datos. Devuelve false si falla localStorage. */
function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(datos));
    return true;
  } catch (error) {
    console.error('No se pudieron guardar los datos:', error);
    return false;
  }
}

/* Id único: randomUUID no siempre está disponible en file://. */
function generarId() {
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}
