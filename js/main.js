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

import { PARAMETROS_INICIALES, MODOS_TABLA } from './contracts.js';
import { simular, resumenAnual } from './mathEngine.js';
import {
  inicializarUI,
  renderizarResumen,
  renderizarTabla,
  establecerModoTabla,
  renderizarContenido,
  renderizarComandosGeoGebra,
  mostrarError,
  formatearCLP,
  formatearCLPCompacto,
} from './uiController.js';
import { crearGrafico, actualizarGrafico, generarComandosGeoGebra } from './chartManager.js';
import { CONTENIDO, obtenerTexto } from './content.js';

/** @typedef {import('./contracts.js').Parametros} Parametros */
/** @typedef {import('./contracts.js').ModoTabla} ModoTabla */
/** @typedef {import('./contracts.js').ResultadoSimulacion} ResultadoSimulacion */

/** Aviso que queda a la vista si Chart.js no carga (la tabla tiene los mismos valores). */
const AVISO_SIN_GRAFICO = 'No se pudo cargar el gráfico. Los mismos valores están en la tabla de valores.';

/**
 * Estado mínimo de la aplicación (solo vive aquí).
 * - modoTabla: la vista anual es la predeterminada (A-15); el detalle mes a mes ya está en el gráfico.
 * - avisoPermanente: aviso que se mantiene aunque la simulación funcione ('' si no hay).
 * @type {{ modoTabla: ModoTabla, ultimoResultado: ResultadoSimulacion | null, avisoPermanente: string }}
 */
const estado = {
  modoTabla: MODOS_TABLA.ANUAL,
  ultimoResultado: null,
  avisoPermanente: '',
};

/**
 * Ciclo principal: parámetros → simulación → renderizado.
 * Si mathEngine lanza RangeError, se muestra el mensaje y se conserva el último resultado válido.
 *
 * @param {Parametros} parametros Parámetros en unidades del motor (r decimal).
 * @returns {void}
 */
function recalcular(parametros) {
  // 1. Simular. RangeError (parámetro inválido): se muestra el aviso y se conserva en
  //    pantalla el último resultado válido.
  let resultado;
  try {
    resultado = simular(parametros);
  } catch (error) {
    mostrarError(error instanceof Error ? error.message : String(error));
    return;
  }
  estado.ultimoResultado = resultado;
  mostrarError(estado.avisoPermanente); // '' oculta el aviso

  // 2. Tarjetas de resumen (y anuncio breve para lectores de pantalla).
  renderizarResumen(resultado.resumen);
  // 3. Gráfico de las dos curvas (no hace nada si Chart.js no cargó).
  actualizarGrafico(resultado.serieMensual);
  // 4. Tabla según la vista elegida.
  renderizarFilas();
  // 5. Comandos para verificar ambas curvas en GeoGebra, con los parámetros que usó la simulación.
  renderizarComandosGeoGebra(generarComandosGeoGebra(resultado.serieMensual, resultado.parametros));
}

/**
 * Dibuja la tabla según estado.modoTabla, sin recalcular la simulación.
 * - 'mensual' → estado.ultimoResultado.serieMensual (hasta 481 filas)
 * - 'anual'   → resumenAnual(estado.ultimoResultado.serieMensual) (hasta 41 filas)
 * Sin resultado todavía, no hay filas que dibujar.
 * @returns {void}
 */
function renderizarFilas() {
  const { ultimoResultado, modoTabla } = estado;
  if (!ultimoResultado) return;
  const filas = modoTabla === MODOS_TABLA.ANUAL ? resumenAnual(ultimoResultado.serieMensual) : ultimoResultado.serieMensual;
  renderizarTabla(filas, modoTabla);
}

/**
 * Manejador para uiController: cambio de vista de la tabla.
 * @param {ModoTabla} modo
 * @returns {void}
 */
function alCambiarModoTabla(modo) {
  estado.modoTabla = modo;
  renderizarFilas();
}

/**
 * Arranque de la aplicación.
 * Orden: textos → gráfico → controles → primer cálculo con PARAMETROS_INICIALES.
 * @returns {void}
 */
function iniciar() {
  // 1. Textos de content.js (no depende del motor ni del gráfico).
  renderizarContenido(obtenerTexto);

  // 2. Gráfico vacío. Si Chart.js no cargó, la app sigue sin gráfico y queda un aviso.
  try {
    crearGrafico(
      /** @type {HTMLCanvasElement} */ (document.querySelector('#grafico-saldos')),
      CONTENIDO.grafico,
      formatearCLP,
      formatearCLPCompacto,
    );
  } catch (error) {
    estado.avisoPermanente = AVISO_SIN_GRAFICO;
    console.warn('[Crecer con números] Sin gráfico:', error instanceof Error ? error.message : error);
  }

  // 3. Controles: sliders e inputs sincronizados; cada cambio llama a recalcular().
  inicializarUI({ alCambiarParametros: recalcular, alCambiarModoTabla });
  establecerModoTabla(estado.modoTabla);

  // 4. Primer cálculo con los valores de ejemplo (Caso D).
  recalcular(PARAMETROS_INICIALES);
}

try {
  iniciar();
} catch (error) {
  // Si algo falla al arrancar, la página conserva el HTML estático y se avisa en consola.
  console.warn('[Crecer con números] Arranque incompleto:', error instanceof Error ? error.message : error);
}
