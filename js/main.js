/**
 * @file main.js — Punto de entrada y orquestador (composition root).
 *
 * Responsable: Camilo Sepúlveda (integración) — ámbitos `ui` y `chart` (push directo a `dev`)
 *
 * Es el ÚNICO módulo que conoce a todos los demás. Los módulos no se importan
 * entre sí (salvo contracts.js), lo que permite trabajar en paralelo sin conflictos:
 *
 *   uiController ──(parámetros)──▶ main ──▶ mathEngine.simular()
 *                                    │
 *        ◀──(resumen, tabla)─────────┼──▶ chartManager.actualizarGrafico()
 *
 * Se carga con <script type="module">: se ejecuta en modo estricto y después de
 * parsear el HTML (equivale a `defer`), por lo que el DOM ya está disponible.
 */

import { PARAMETROS_INICIALES, MODOS_TABLA, NoImplementadoError } from './contracts.js';
import { simular, resumenAnual } from './mathEngine.js';
import {
  inicializarUI,
  renderizarResumen,
  renderizarTabla,
  renderizarContenido,
  renderizarComandosGeoGebra,
  mostrarError,
} from './uiController.js';
import { crearGrafico, actualizarGrafico, generarComandosGeoGebra } from './chartManager.js';
import { CONTENIDO, obtenerTexto } from './content.js';

/** @typedef {import('./contracts.js').Parametros} Parametros */
/** @typedef {import('./contracts.js').ModoTabla} ModoTabla */
/** @typedef {import('./contracts.js').ResultadoSimulacion} ResultadoSimulacion */

/**
 * Estado mínimo de la aplicación (solo vive aquí).
 * @type {{ modoTabla: ModoTabla, ultimoResultado: ResultadoSimulacion | null }}
 */
const estado = {
  modoTabla: MODOS_TABLA.MENSUAL,
  ultimoResultado: null,
};

/**
 * Ciclo principal: parámetros → simulación → renderizado.
 * Si mathEngine lanza RangeError, se muestra el mensaje y se conserva el último resultado válido.
 *
 * @param {Parametros} parametros Parámetros en unidades del motor (r decimal).
 * @returns {void}
 */
function recalcular(parametros) {
  // 1. Simular. RangeError (parámetro inválido) o NoImplementadoError (motor aún sin implementar):
  //    se muestra el aviso y se conserva en pantalla el último resultado válido.
  let resultado;
  try {
    resultado = simular(parametros);
  } catch (error) {
    mostrarError(error instanceof Error ? error.message : String(error));
    return;
  }
  estado.ultimoResultado = resultado;
  mostrarError('');

  // TODO: [Camilo Sepúlveda] Cuando estén implementadas (necesitan simular() en dev):
  //  2. renderizarResumen(resultado.resumen)
  //  3. actualizarGrafico(resultado.serieMensual)
  //  4. renderizarFilas()

  // 5. Comandos para verificar ambas curvas en GeoGebra, con los parámetros que usó la simulación.
  renderizarComandosGeoGebra(generarComandosGeoGebra(resultado.serieMensual, resultado.parametros));
}

/**
 * Dibuja la tabla según estado.modoTabla, sin recalcular la simulación.
 * - 'mensual' → estado.ultimoResultado.serieMensual
 * - 'anual'   → resumenAnual(estado.ultimoResultado.serieMensual)
 * @returns {void}
 */
function renderizarFilas() {
  // TODO: [Camilo Sepúlveda] Elegir filas según el modo y llamar renderizarTabla(filas, estado.modoTabla).
  throw new NoImplementadoError('main.renderizarFilas');
}

/**
 * Manejador para uiController: cambio de vista de la tabla.
 * @param {ModoTabla} modo
 * @returns {void}
 */
function alCambiarModoTabla(modo) {
  estado.modoTabla = modo;
  if (estado.ultimoResultado) renderizarFilas(); // sin resultado todavía, no hay filas que dibujar
}

/**
 * Arranque de la aplicación.
 * Orden: textos → gráfico → controles → primer cálculo con PARAMETROS_INICIALES.
 * @returns {void}
 */
function iniciar() {
  // 1. Textos de content.js (no depende del motor ni del gráfico).
  renderizarContenido(obtenerTexto);

  // TODO: [Camilo Sepúlveda]
  //  2. crearGrafico(document.querySelector('#grafico-saldos'), CONTENIDO.grafico)
  //     (si window.Chart no existe → mostrarError y continuar sin gráfico)

  // 3. Controles: sliders e inputs sincronizados; cada cambio llama a recalcular().
  inicializarUI({ alCambiarParametros: recalcular, alCambiarModoTabla });

  // 4. Primer cálculo con los valores de ejemplo (Caso D).
  recalcular(PARAMETROS_INICIALES);
}

try {
  iniciar();
} catch (error) {
  // Si algo falla al arrancar, la página conserva el HTML estático y se avisa en consola.
  console.warn('[Crecer con números] Arranque incompleto:', error instanceof Error ? error.message : error);
}
