/**
 * @file chartManager.js — Gráfico comparativo de dos curvas (Chart.js vía CDN).
 *
 * Responsable: Camilo Sepúlveda — ámbitos `ui` y `chart` (push directo a `dev`)
 *
 * Dependencia externa: Chart.js 4.4.1 cargado en index.html como script clásico
 * con `defer`, por lo que está disponible como `window.Chart` antes de main.js.
 *
 * Reglas del módulo:
 *  - NO importa mathEngine: recibe la serie ya calculada desde main.js.
 *  - NO calcula nada financiero: solo dibuja los valores que recibe.
 *  - Los colores salen de las variables CSS (styles.css), no se escriben aquí.
 *
 * Verificación con GeoGebra: generarComandosGeoGebra() produce texto para pegar en
 * https://www.geogebra.org/graphing y comparar ambas curvas punto a punto.
 */

import { NoImplementadoError } from './contracts.js';

/** @typedef {import('./contracts.js').Parametros} Parametros */
/** @typedef {import('./contracts.js').FilaMensual} FilaMensual */
/** @typedef {import('./contracts.js').ComandosGeoGebra} ComandosGeoGebra */

/**
 * Textos del gráfico (vienen de content.js → CONTENIDO.grafico).
 * @typedef {Object} EtiquetasGrafico
 * @property {string} ejeX
 * @property {string} ejeY
 * @property {string} serieSinAportes
 * @property {string} serieConAportes
 */

/** Instancia única de Chart (estado privado del módulo). @type {any} */
let grafico = null;

/**
 * Lee un color definido en :root para mantener una sola paleta (CSS).
 *
 * @param {string} nombreVariable Ej.: '--color-serie-sin-aportes'.
 * @returns {string} Valor CSS sin espacios, ej. '#2b6cb0'.
 */
function leerColorCSS(nombreVariable) {
  // TODO: [Camilo Sepúlveda] getComputedStyle(document.documentElement).getPropertyValue(nombreVariable).trim()
  throw new NoImplementadoError('chartManager.leerColorCSS');
}

/**
 * Crea el gráfico de líneas vacío con dos datasets: [0] "Sin aportes", [1] "Con aportes".
 *
 * Recomendaciones (rendimiento con sliders y hasta 481 puntos):
 *  - `animation: false`, `pointRadius: 0`, `interaction: { mode: 'index', intersect: false }`.
 *  - Tooltip con formato CLP (recibir el formateador desde uiController si se necesita).
 *
 * @param {HTMLCanvasElement} canvas   Elemento `#grafico-saldos`.
 * @param {EtiquetasGrafico}  etiquetas Textos de ejes y leyenda.
 * @returns {void}
 * @throws {Error} Si `window.Chart` no existe (el CDN no cargó): main.js debe mostrar un aviso.
 */
export function crearGrafico(canvas, etiquetas) {
  // TODO: [Camilo Sepúlveda] new window.Chart(canvas, { type: 'line', data: { labels: [], datasets: [...] }, options })
  // TODO: [Camilo Sepúlveda] Colores: leerColorCSS('--color-serie-sin-aportes') y '--color-serie-con-aportes'.
  throw new NoImplementadoError('chartManager.crearGrafico');
}

/**
 * Reemplaza los datos de ambas curvas y redibuja.
 *
 * Eje X: mes k (0..n).   Eje Y: saldo en CLP.
 *  - dataset[0] ← fila.saldoSinAportes   (C(k) = P(1 + i)^k)
 *  - dataset[1] ← fila.saldoConAportes   (C(k+1) = C(k)(1 + i) + M)
 *
 * @param {FilaMensual[]} serieMensual Serie de largo n + 1.
 * @returns {void}
 */
export function actualizarGrafico(serieMensual) {
  // TODO: [Camilo Sepúlveda] Asignar labels/data y llamar grafico.update('none').
  throw new NoImplementadoError('chartManager.actualizarGrafico');
}

/** Decimales de los montos en los comandos de GeoGebra (centavos). */
const DECIMALES_MONTO = 2;

/** Decimales de la tasa anual en los comandos de GeoGebra (r ya viene en decimal: 0.05). */
const DECIMALES_TASA = 10;

/**
 * Escribe un número como lo lee GeoGebra: punto decimal, sin separador de miles y sin
 * ceros sobrantes. Ej.: 1051161.897881733 con 2 decimales → "1051161.9".
 *
 * No es el formato que ve el usuario (ese lo hace uiController con es-CL): es texto
 * para pegar en la barra de entrada de GeoGebra, que no acepta la coma decimal.
 *
 * @param {number} valor
 * @param {number} decimales Máximo de decimales.
 * @returns {string}
 * @throws {RangeError} Si el valor no es finito (GeoGebra no tiene cómo representarlo).
 */
function numeroGeoGebra(valor, decimales) {
  if (!Number.isFinite(valor)) {
    throw new RangeError(`GeoGebra: el valor ${valor} no es un número finito.`);
  }
  // Number(...) quita los ceros sobrantes y convierte -0 en 0.
  return String(Number(valor.toFixed(decimales)));
}

/**
 * Lista de puntos (k, saldo) con la sintaxis de GeoGebra: "{(0, 1000000), (12, 1051161.9)}".
 *
 * @param {FilaMensual[]} filas
 * @param {'saldoSinAportes' | 'saldoConAportes'} campo
 * @returns {string}
 */
function listaDePuntos(filas, campo) {
  const puntos = filas.map((fila) => `(${fila.k}, ${numeroGeoGebra(fila[campo], DECIMALES_MONTO)})`);
  return `{${puntos.join(', ')}}`;
}

/**
 * Genera comandos para verificar las curvas en GeoGebra (usar punto decimal).
 *
 * Salida con el Caso D (P = 1.000.000, r = 5 %, M = 50.000, t = 10):
 *   funcionSinAportes:   "f(x) = 1000000 * (1 + 0.05 / 12)^x"
 *   iteracionConAportes: "L = IterationList(c * (1 + 0.05 / 12) + 50000, c, {1000000}, 120)"
 *   puntosSinAportes:    "{(0, 1000000), (12, 1051161.9), …, (120, 1647009.5)}"
 *   puntosConAportes:    "{(0, 1000000), (12, 1665104.67), …, (120, 9411123.47)}"
 *
 * - En las cuatro, x (o k) es el número de mes, igual que en el gráfico.
 * - f(x) y L los calcula GeoGebra por su cuenta; las listas de puntos son los valores
 *   de la simulación. Si los puntos caen sobre f(x) y coinciden con L, el cálculo está bien.
 * - L(1) es el mes 0, así que el saldo del mes k es L(k + 1). Ej.: L(121) = C(120).
 * - Las multiplicaciones llevan `*` explícito para que GeoGebra no lea `c (…)` como
 *   una función llamada c.
 * - Los puntos se redondean a centavos; f(x) y L usan los parámetros exactos.
 * - El último mes siempre entra en las listas, aunque no sea múltiplo de `cadaMeses`.
 *
 * @param {FilaMensual[]} serieMensual Serie de largo n + 1 (k = 0..n), la misma del gráfico.
 * @param {Parametros}    parametros   Los parámetros con que se calculó la serie.
 * @param {number}        [cadaMeses=12] Submuestreo de puntos (12 = un punto por año).
 * @returns {ComandosGeoGebra}
 * @throws {RangeError} Si `cadaMeses` no es un entero ≥ 1, si la serie está vacía
 *   o si algún valor no es finito.
 */
export function generarComandosGeoGebra(serieMensual, parametros, cadaMeses = 12) {
  if (!Number.isInteger(cadaMeses) || cadaMeses < 1) {
    throw new RangeError(`cadaMeses debe ser un entero mayor o igual a 1 (llegó ${cadaMeses}).`);
  }
  if (serieMensual.length === 0) {
    throw new RangeError('La serie mensual está vacía: no hay puntos que verificar.');
  }

  const capital = numeroGeoGebra(parametros.P, DECIMALES_MONTO);
  const aporte = numeroGeoGebra(parametros.M, DECIMALES_MONTO);
  const factor = `(1 + ${numeroGeoGebra(parametros.r, DECIMALES_TASA)} / 12)`;
  const ultima = serieMensual.length - 1;
  const meses = serieMensual[ultima].k; // n = 12·t, tomado de la misma serie que se dibuja
  const filas = serieMensual.filter((fila, indice) => fila.k % cadaMeses === 0 || indice === ultima);

  return {
    funcionSinAportes: `f(x) = ${capital} * ${factor}^x`,
    iteracionConAportes: `L = IterationList(c * ${factor} + ${aporte}, c, {${capital}}, ${meses})`,
    puntosSinAportes: listaDePuntos(filas, 'saldoSinAportes'),
    puntosConAportes: listaDePuntos(filas, 'saldoConAportes'),
  };
}

/**
 * Libera la instancia de Chart (útil al recrear el gráfico o en pruebas).
 * @returns {void}
 */
export function destruirGrafico() {
  // TODO: [Camilo Sepúlveda] grafico?.destroy(); grafico = null;
  throw new NoImplementadoError('chartManager.destruirGrafico');
}
