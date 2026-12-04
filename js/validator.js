/**
 * @file validator.js — Ejecutor de la batería de validación (navegador y Node).
 *
 * Responsable: Maximiliano Montoya — ámbito `qa` (push directo a `dev`)
 *
 * Reglas del módulo:
 *  - No importa los casos ni el motor directamente: los recibe como argumentos
 *    (inyección de dependencias). Así se puede validar cualquier implementación.
 *  - No toca el DOM salvo en renderizarReporte(), que solo usa tests/test.html.
 *  - Estados posibles de un caso:
 *      OK        |obtenido − esperado| ≤ tolerancia
 *      FALLA     fuera de tolerancia
 *      PENDIENTE la función lanzó NoImplementadoError (stub aún sin implementar)
 *      ERROR     cualquier otra excepción o resultado no numérico (NaN, undefined)
 *
 * Uso:
 *   Navegador → servir el repo y abrir /tests/test.html (resultado en pantalla y consola).
 *   Node      → npm test   (equivale a: node tests/run.js; termina con código 1 si hay FALLA o ERROR).
 */

import { NoImplementadoError } from './contracts.js';

/** @typedef {import('../tests/validationCases.js').CasoValidacion} CasoValidacion */
/** @typedef {typeof import('./mathEngine.js')} MotorCalculo */

/**
 * @typedef {'OK' | 'FALLA' | 'PENDIENTE' | 'ERROR'} EstadoCaso
 */

/**
 * @typedef {Object} ResultadoCaso
 * @property {string}      id
 * @property {string}      grupo
 * @property {string}      descripcion
 * @property {number}      esperado
 * @property {number|null} obtenido    null si el caso no produjo número.
 * @property {number|null} diferencia  |obtenido − esperado|, o null.
 * @property {number}      tolerancia
 * @property {EstadoCaso}  estado
 * @property {string}      [mensaje]   Detalle del error, si lo hubo.
 */

/**
 * @typedef {Object} ReporteValidacion
 * @property {number}          total
 * @property {number}          aprobados
 * @property {number}          fallidos
 * @property {number}          pendientes
 * @property {number}          errores
 * @property {ResultadoCaso[]} resultados
 */

/**
 * Compara dos números con tolerancia absoluta.
 *
 * Regla del proyecto: tolerancia = media unidad del último dígito informado en la Etapa 2.
 * Ej.: '$1.283.359' → 0.5 ; '13,9 años' → 0.05 ; '6,95 %' → 0.00005.
 *
 * Valores exactamente iguales cuentan como dentro de tolerancia, aunque no sean finitos:
 * así `Infinity` vs. `Infinity` (tasa 0 %, caso X3) es OK, porque |Infinity − Infinity| es NaN
 * y la resta nunca lo aprobaría (AUDITORIA · A-07). `NaN` nunca es igual a nada, así que no pasa.
 *
 * @param {number} obtenido
 * @param {number} esperado
 * @param {number} tolerancia ≥ 0
 * @returns {boolean} true si son el mismo número, o si ambos son finitos y |obtenido − esperado| ≤ tolerancia.
 */
export function dentroDeTolerancia(obtenido, esperado, tolerancia) {
  if (typeof obtenido === 'number' && obtenido === esperado) return true;
  if (![obtenido, esperado, tolerancia].every(Number.isFinite) || tolerancia < 0) return false;
  return Math.abs(obtenido - esperado) <= tolerancia;
}

/**
 * true si el error viene de un stub sin implementar.
 * Revisa también el nombre por si el doble de prueba trae su propia copia de la clase.
 *
 * @param {unknown} error
 * @returns {boolean}
 */
function esNoImplementado(error) {
  return error instanceof NoImplementadoError || (error instanceof Error && error.name === 'NoImplementadoError');
}

/**
 * Ejecuta un caso: llama `caso.calcular(motor)` y clasifica el resultado.
 *  - Lanza NoImplementadoError        → PENDIENTE
 *  - Lanza cualquier otro error       → ERROR
 *  - Devuelve algo que no es número o NaN → ERROR
 *  - Devuelve un número               → OK o FALLA según dentroDeTolerancia()
 *
 * @param {CasoValidacion} caso
 * @param {MotorCalculo}   motor Módulo mathEngine (o un doble de prueba).
 * @returns {ResultadoCaso} Nunca lanza: captura excepciones y las refleja en `estado`.
 */
export function ejecutarCaso(caso, motor) {
  const { id, grupo, descripcion, esperado, tolerancia } = caso;
  const base = { id, grupo, descripcion, esperado, obtenido: null, diferencia: null, tolerancia };

  let valor;
  try {
    valor = caso.calcular(motor);
  } catch (error) {
    if (esNoImplementado(error)) return { ...base, estado: 'PENDIENTE', mensaje: error.message };
    const mensaje = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { ...base, estado: 'ERROR', mensaje };
  }

  if (typeof valor !== 'number' || Number.isNaN(valor)) {
    return { ...base, estado: 'ERROR', mensaje: `Resultado no numérico: ${String(valor)}` };
  }

  const diferencia = valor === esperado ? 0 : Math.abs(valor - esperado);
  const estado = dentroDeTolerancia(valor, esperado, tolerancia) ? 'OK' : 'FALLA';
  return { ...base, obtenido: valor, diferencia, estado };
}

/**
 * Ejecuta todos los casos y agrega los totales.
 *
 * @param {CasoValidacion[]} casos
 * @param {MotorCalculo}     motor
 * @returns {ReporteValidacion}
 */
export function ejecutarTodos(casos, motor) {
  const resultados = casos.map((caso) => ejecutarCaso(caso, motor));
  const contar = (/** @type {EstadoCaso} */ estado) => resultados.filter((r) => r.estado === estado).length;
  return {
    total: resultados.length,
    aprobados: contar('OK'),
    fallidos: contar('FALLA'),
    pendientes: contar('PENDIENTE'),
    errores: contar('ERROR'),
    resultados,
  };
}

/**
 * Línea final del reporte, ej.: "23 casos: 20 OK · 1 FALLA · 2 PENDIENTE · 0 ERROR".
 * La usan imprimirReporte y tests/test.html (#resumen-validacion).
 *
 * @param {ReporteValidacion} reporte
 * @returns {string}
 */
export function resumirReporte(reporte) {
  const { total, aprobados, fallidos, pendientes, errores } = reporte;
  return `${total} casos: ${aprobados} OK · ${fallidos} FALLA · ${pendientes} PENDIENTE · ${errores} ERROR`;
}

/**
 * Imprime el reporte en consola: una tabla por grupo (A–E, X), en el orden de los casos,
 * el detalle de cada ERROR, las funciones pendientes (una vez cada una) y la línea final.
 *
 * @param {ReporteValidacion} reporte
 * @returns {void}
 */
export function imprimirReporte(reporte) {
  const grupos = [...new Set(reporte.resultados.map((r) => r.grupo))];

  for (const grupo of grupos) {
    const filas = reporte.resultados.filter((r) => r.grupo === grupo);
    console.group(`Grupo ${grupo}`);
    console.table(
      Object.fromEntries(
        filas.map((r) => [r.id, { descripcion: r.descripcion, esperado: r.esperado, obtenido: r.obtenido, diferencia: r.diferencia, estado: r.estado }]),
      ),
    );
    console.groupEnd();
  }

  for (const r of reporte.resultados.filter((x) => x.estado === 'ERROR')) {
    console.error(`ERROR en ${r.id} (${r.descripcion}): ${r.mensaje}`);
  }

  const pendientes = [...new Set(reporte.resultados.filter((r) => r.estado === 'PENDIENTE').map((r) => r.mensaje))];
  if (pendientes.length > 0) console.info(`Funciones pendientes:\n  ${pendientes.join('\n  ')}`);

  console.log(resumirReporte(reporte));
}

/** Columnas de la tabla del reporte en tests/test.html. */
const COLUMNAS = ['ID', 'Descripción', 'Esperado', 'Obtenido', 'Diferencia', 'Estado', 'Detalle'];

/**
 * Crea un elemento con texto plano (textContent, nunca innerHTML) y atributos opcionales.
 *
 * @param {string} etiqueta Ej.: 'td'.
 * @param {string} texto
 * @param {Record<string, string>} [atributos]
 * @returns {HTMLElement}
 */
function crearCelda(etiqueta, texto, atributos = {}) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  for (const [nombre, valor] of Object.entries(atributos)) elemento.setAttribute(nombre, valor);
  return elemento;
}

/**
 * Muestra un número tal cual, sin redondear: el reporte sirve para comparar valores exactos.
 *
 * @param {number | null} valor
 * @returns {string} '—' si el caso no produjo número.
 */
function mostrarNumero(valor) {
  return valor === null ? '—' : String(valor);
}

/**
 * Dibuja el reporte como tabla HTML dentro de `contenedor` (solo para tests/test.html).
 *  - Un <tbody> por grupo (A–E, X), con una fila de título.
 *  - Cada fila lleva data-estado="OK|FALLA|PENDIENTE|ERROR" para que el CSS la coloree;
 *    el estado también va escrito, así que no depende solo del color.
 *  - Reemplaza lo que hubiera antes en el contenedor.
 *
 * @param {ReporteValidacion} reporte
 * @param {HTMLElement}       contenedor
 * @returns {void}
 */
export function renderizarReporte(reporte, contenedor) {
  const tabla = document.createElement('table');
  tabla.className = 'reporte';
  tabla.append(crearCelda('caption', 'Resultado de cada caso'));

  const filaTitulos = document.createElement('tr');
  for (const titulo of COLUMNAS) filaTitulos.append(crearCelda('th', titulo, { scope: 'col' }));
  tabla.createTHead().append(filaTitulos);

  const grupos = [...new Set(reporte.resultados.map((r) => r.grupo))];
  for (const grupo of grupos) {
    const cuerpo = tabla.createTBody();
    const filaGrupo = document.createElement('tr');
    filaGrupo.className = 'grupo';
    filaGrupo.append(crearCelda('th', `Grupo ${grupo}`, { scope: 'rowgroup', colspan: String(COLUMNAS.length) }));
    cuerpo.append(filaGrupo);

    for (const r of reporte.resultados.filter((x) => x.grupo === grupo)) {
      const fila = document.createElement('tr');
      fila.dataset.estado = r.estado;
      fila.append(
        crearCelda('th', r.id, { scope: 'row' }),
        crearCelda('td', r.descripcion),
        crearCelda('td', mostrarNumero(r.esperado), { class: 'numero' }),
        crearCelda('td', mostrarNumero(r.obtenido), { class: 'numero' }),
        crearCelda('td', mostrarNumero(r.diferencia), { class: 'numero' }),
        crearCelda('td', r.estado, { class: 'estado' }),
        crearCelda('td', r.mensaje ?? ''),
      );
      cuerpo.append(fila);
    }
  }

  contenedor.replaceChildren(tabla);
}
