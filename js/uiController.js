/**
 * @file uiController.js — Controles, tarjetas de resumen y tabla de valores.
 *
 * Responsable: Camilo Sepúlveda — ámbitos `ui` y `chart` (push directo a `dev`)
 *
 * Reglas del módulo:
 *  - NO importa mathEngine ni calcula fórmulas: recibe resultados desde main.js.
 *  - Única capa que convierte unidades de presentación: r en % (UI) ↔ decimal (motor).
 *  - Único lugar donde se redondea y formatea (Intl.NumberFormat 'es-CL').
 *  - Selecciona elementos solo mediante el contrato DOM (README §4.5 y SELECTORES).
 *  - Escribe texto con textContent (nunca innerHTML).
 *
 * Eventos DOM que escucha (registrados en inicializarUI):
 *  - `input`  en input[type=range][data-param]   → sincroniza el input numérico y notifica (throttle con requestAnimationFrame).
 *  - `change` en input[type=number][data-param]  → limita al rango (clamp), sincroniza el slider y notifica.
 *  - `change` en input[name="modo-tabla"]        → notifica alCambiarModoTabla('mensual' | 'anual').
 *  - `click`  en #btn-restablecer                → carga PARAMETROS_INICIALES y notifica.
 *  - `submit` en #form-parametros                → preventDefault() (no recargar la página).
 */

import { LIMITES, PARAMETROS_INICIALES, MODOS_TABLA, FORMATO } from './contracts.js';

/** @typedef {import('./contracts.js').Parametros} Parametros */
/** @typedef {import('./contracts.js').ResumenSimulacion} ResumenSimulacion */
/** @typedef {import('./contracts.js').FilaMensual} FilaMensual */
/** @typedef {import('./contracts.js').FilaAnual} FilaAnual */
/** @typedef {import('./contracts.js').ModoTabla} ModoTabla */
/** @typedef {import('./contracts.js').ManejadoresUI} ManejadoresUI */
/** @typedef {import('./contracts.js').ComandosGeoGebra} ComandosGeoGebra */

/** Contrato DOM. Cambiar un selector implica cambiar index.html y README §4.5. */
export const SELECTORES = Object.freeze({
  formulario: '#form-parametros',
  rango: (/** @type {keyof Parametros} */ p) => `input[type="range"][data-param="${p}"]`,
  numero: (/** @type {keyof Parametros} */ p) => `input[type="number"][data-param="${p}"]`,
  modoTabla: 'input[name="modo-tabla"]',
  restablecer: '#btn-restablecer',
  botonTema: '#btn-tema',
  formato: (/** @type {keyof Parametros} */ p) => `[data-formato="${p}"]`,
  salida: (/** @type {string} */ campo) => `[data-output="${campo}"]`,
  salidas: '[data-output]',
  anuncio: '#anuncio-resultados',
  cuerpoTabla: '#tabla-saldos tbody',
  contenido: '[data-content]',
  contenidoLista: '[data-content-lista]',
  geogebra: '#geogebra-comandos',
  error: '#mensaje-error',
});

// ─────────────────────────────────────────────────────────────────────────────
// Inicialización y lectura de controles
// ─────────────────────────────────────────────────────────────────────────────

/** Parámetros en el orden de LIMITES (P, r, M, t). @type {Array<keyof Parametros>} */
const PARAMETROS = /** @type {Array<keyof Parametros>} */ (Object.keys(LIMITES));

/**
 * Factor de presentación: valor en la UI = valor del motor × escala.
 * Solo la tasa cambia de unidad (decimal → %); el resto se muestra igual que en el motor.
 */
const ESCALA_UI = Object.freeze({ P: 1, r: 100, M: 1, t: 1 });

/** Callbacks de main.js, guardados por inicializarUI. @type {ManejadoresUI | null} */
let manejadoresUI = null;

/** true mientras hay una notificación agendada para el próximo cuadro de animación. */
let notificacionPendiente = false;

/**
 * Convierte un valor del motor a la unidad de la UI (r: 0.05 → 5).
 * toPrecision(12) solo limpia el ruido binario (0.2 × 100 = 20.000000000000004 → 20); no redondea resultados.
 *
 * @param {keyof Parametros} param
 * @param {number} valor Valor en unidades del motor.
 * @returns {number}
 */
function aUnidadUI(param, valor) {
  return Number((valor * ESCALA_UI[param]).toPrecision(12));
}

/**
 * Convierte un valor de la UI a la unidad del motor (r: 5 → 0.05).
 *
 * @param {keyof Parametros} param
 * @param {number} valor Valor tal como lo muestra el control.
 * @returns {number}
 */
function aUnidadMotor(param, valor) {
  return Number((valor / ESCALA_UI[param]).toPrecision(12));
}

/**
 * Slider e input numérico de un parámetro (contrato DOM: data-param).
 *
 * @param {keyof Parametros} param
 * @returns {{ rango: HTMLInputElement, numero: HTMLInputElement }}
 */
function controlesDe(param) {
  return {
    rango: /** @type {HTMLInputElement} */ (document.querySelector(SELECTORES.rango(param))),
    numero: /** @type {HTMLInputElement} */ (document.querySelector(SELECTORES.numero(param))),
  };
}

/**
 * Texto que lee un lector de pantalla para el valor de un slider (aria-valuetext, AUDITORIA · A-16).
 *
 * @param {keyof Parametros} param
 * @param {number} valor Valor en unidades del motor.
 * @returns {string} Ej.: '$1.000.000', '5,00 %', '10 años'.
 */
function textoAccesible(param, valor) {
  if (param === 'r') return formatearPorcentaje(valor, 2);
  if (param === 't') return formatearAnios(valor, 0);
  return formatearCLP(valor);
}

/**
 * Muestra el monto con separador de miles («$1.000.000») bajo el campo numérico de P y M.
 * Un `<input type="number">` no puede mostrar puntos de miles; este texto de apoyo hace
 * legible la cifra mientras se escribe. Es solo presentación (aria-hidden): no cambia ningún valor.
 *
 * @param {keyof Parametros} param
 * @returns {void}
 */
function actualizarFormato(param) {
  const salida = document.querySelector(SELECTORES.formato(param));
  if (!salida) return;
  const valor = controlesDe(param).numero.valueAsNumber;
  salida.textContent = Number.isFinite(valor) ? formatearCLP(aUnidadMotor(param, valor)) : '';
}

/**
 * Actualiza la variable CSS --progreso (0 % a 100 %) con la que styles.css pinta
 * el tramo recorrido del slider. Solo es presentación: no cambia ningún valor.
 *
 * @param {HTMLInputElement} rango Slider (input[type="range"]).
 * @returns {void}
 */
function actualizarRelleno(rango) {
  const min = Number(rango.min);
  const max = Number(rango.max);
  const proporcion = max > min ? (rango.valueAsNumber - min) / (max - min) : 0;
  rango.style.setProperty('--progreso', `${Math.min(1, Math.max(0, proporcion)) * 100}%`);
}

/**
 * Avisa a main.js que cambiaron los parámetros, como máximo una vez por cuadro de animación.
 * Así, arrastrar un slider no dispara decenas de simulaciones por segundo.
 * @returns {void}
 */
function notificarCambioParametros() {
  if (notificacionPendiente || !manejadoresUI) return;
  notificacionPendiente = true;
  requestAnimationFrame(() => {
    notificacionPendiente = false;
    manejadoresUI?.alCambiarParametros(leerParametros());
  });
}

/**
 * Configura los controles y registra los eventos DOM (ver encabezado del archivo).
 * Deja en los controles PARAMETROS_INICIALES; el primer cálculo lo pide main.js.
 *
 * @param {ManejadoresUI} manejadores Callbacks entregados por main.js.
 * @returns {void}
 */
export function inicializarUI(manejadores) {
  manejadoresUI = manejadores;
  inicializarTema();
  aplicarLimites();
  establecerParametros(PARAMETROS_INICIALES);

  const formulario = /** @type {HTMLFormElement} */ (document.querySelector(SELECTORES.formulario));
  formulario.addEventListener('submit', (evento) => evento.preventDefault());

  // Delegación: un listener para los 4 sliders y otro para los 4 inputs numéricos.
  formulario.addEventListener('input', (evento) => {
    const control = evento.target;
    if (!(control instanceof HTMLInputElement) || control.type !== 'range') return;
    const param = /** @type {keyof Parametros | undefined} */ (control.dataset.param);
    if (!param || !(param in LIMITES)) return;

    controlesDe(param).numero.value = control.value;
    actualizarFormato(param);
    control.setAttribute('aria-valuetext', textoAccesible(param, aUnidadMotor(param, control.valueAsNumber)));
    actualizarRelleno(control);
    notificarCambioParametros();
  });

  // Al escribir en un campo numérico solo se refresca el monto formateado; el cálculo
  // espera al evento `change` (al salir del campo o con Enter).
  formulario.addEventListener('input', (evento) => {
    const control = evento.target;
    if (!(control instanceof HTMLInputElement) || control.type !== 'number') return;
    const param = /** @type {keyof Parametros | undefined} */ (control.dataset.param);
    if (param && param in LIMITES) actualizarFormato(param);
  });

  formulario.addEventListener('change', (evento) => {
    const control = evento.target;
    if (!(control instanceof HTMLInputElement) || control.type !== 'number' || !control.dataset.param) return;

    establecerParametros(leerParametros()); // limita al rango, corrige vacíos y sincroniza el slider
    notificarCambioParametros();
  });

  document.querySelector(SELECTORES.restablecer)?.addEventListener('click', () => {
    establecerParametros(PARAMETROS_INICIALES);
    notificarCambioParametros();
  });

  const modosValidos = Object.values(MODOS_TABLA);
  for (const opcion of document.querySelectorAll(SELECTORES.modoTabla)) {
    opcion.addEventListener('change', () => {
      const input = /** @type {HTMLInputElement} */ (opcion);
      if (input.checked && modosValidos.includes(input.value)) {
        manejadoresUI?.alCambiarModoTabla(/** @type {ModoTabla} */ (input.value));
      }
    });
  }
}

/** Clave de localStorage donde se guarda el tema elegido ('claro' | 'oscuro'). */
const CLAVE_TEMA = 'crecer-tema';

/**
 * Tema que se está viendo: el elegido con el botón (data-tema en <html>) o, si no hay,
 * el del sistema.
 * @returns {'claro' | 'oscuro'}
 */
function temaVigente() {
  const elegido = document.documentElement.dataset.tema;
  if (elegido === 'claro' || elegido === 'oscuro') return elegido;
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

/**
 * Botón «Modo oscuro» (aria-pressed): alterna entre claro y oscuro, guarda la elección en
 * localStorage y fija data-tema en <html>; styles.css y chartManager reaccionan a ese atributo.
 * Mientras no se elija, el botón sigue el tema del sistema. El tema guardado se aplica antes
 * de pintar con el script de index.html, para evitar el parpadeo.
 * @returns {void}
 */
function inicializarTema() {
  const boton = document.querySelector(SELECTORES.botonTema);
  if (!boton) return;
  const sincronizar = () => boton.setAttribute('aria-pressed', String(temaVigente() === 'oscuro'));
  sincronizar();

  boton.addEventListener('click', () => {
    const nuevo = temaVigente() === 'oscuro' ? 'claro' : 'oscuro';
    document.documentElement.dataset.tema = nuevo;
    try {
      localStorage.setItem(CLAVE_TEMA, nuevo);
    } catch {
      /* almacenamiento bloqueado: el cambio vale solo para esta visita */
    }
    sincronizar();
  });
  globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', sincronizar);
}

/**
 * Copia LIMITES a los atributos min/max/step de cada slider e input numérico.
 * Para `r` convierte a porcentaje (0.2 → 20; paso 0.0005 → 0.05).
 * @returns {void}
 */
function aplicarLimites() {
  for (const param of PARAMETROS) {
    const { min, max, paso } = LIMITES[param];
    for (const control of Object.values(controlesDe(param))) {
      control.min = String(aUnidadUI(param, min));
      control.max = String(aUnidadUI(param, max));
      control.step = String(aUnidadUI(param, paso));
    }
  }
}

/**
 * Lee los controles y devuelve parámetros en UNIDADES DEL MOTOR.
 * - Fuente de verdad: el input numérico (permite valores entre pasos del slider, ej. $1.234.567).
 *   Si está vacío o inválido, se usa el valor del slider.
 * - r: el control muestra %, se devuelve decimal (5 → 0.05).
 * - Valores fuera de rango se limitan a LIMITES; t se redondea a entero.
 *
 * @returns {Parametros}
 */
export function leerParametros() {
  const parametros = /** @type {Parametros} */ ({});
  for (const param of PARAMETROS) {
    const { rango, numero } = controlesDe(param);
    const valorUI = Number.isFinite(numero.valueAsNumber) ? numero.valueAsNumber : rango.valueAsNumber;
    const { min, max } = LIMITES[param];
    const valor = Math.min(max, Math.max(min, aUnidadMotor(param, valorUI)));
    parametros[param] = param === 't' ? Math.round(valor) : valor;
  }
  return parametros;
}

/**
 * Escribe parámetros (unidades del motor) en sliders e inputs numéricos sincronizados,
 * y actualiza el aria-valuetext de cada slider con el valor formateado y su relleno de color.
 *
 * @param {Parametros} parametros
 * @returns {void}
 */
export function establecerParametros(parametros) {
  for (const param of PARAMETROS) {
    const { rango, numero } = controlesDe(param);
    const valorUI = String(aUnidadUI(param, parametros[param]));
    numero.value = valorUI;
    rango.value = valorUI;
    rango.setAttribute('aria-valuetext', textoAccesible(param, parametros[param]));
    actualizarRelleno(rango);
    actualizarFormato(param);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Renderizado
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Formato de cada campo de ResumenSimulacion que tiene un [data-output] en las tarjetas.
 * Montos sin decimales; años con 1 decimal; tasa anual con 2 decimales y mensual con 3
 * (es chica: 0,579 %).
 * @type {Readonly<Record<string, (valor: number) => string>>}
 */
const FORMATO_RESUMEN = Object.freeze({
  montoConAportes: (valor) => formatearCLP(valor),
  montoSinAportes: (valor) => formatearCLP(valor),
  valorFuturoAportes: (valor) => formatearCLP(valor),
  totalAportado: (valor) => formatearCLP(valor),
  interesGenerado: (valor) => formatearCLP(valor),
  tiempoDuplicacion: (valor) => formatearAnios(valor, 1),
  regla72: (valor) => formatearAnios(valor, 1),
  tasaParaDuplicar: (valor) => formatearPorcentaje(valor, 2),
  tasaMensualParaDuplicar: (valor) => formatearPorcentaje(valor, 3),
});

/** Espera desde el último cambio antes de anunciar el resultado (A-10): solo se lee cuando el slider se detiene. */
const ESPERA_ANUNCIO_MS = 500;

/** Temporizador del anuncio pendiente. @type {ReturnType<typeof setTimeout> | undefined} */
let temporizadorAnuncio;

/** El primer resumen (al cargar la página) no se anuncia: el lector recién empieza a leerla. */
let primerResumen = true;

/** Función de content.js guardada por renderizarContenido, para armar el anuncio. @type {((ruta: string) => (string | string[] | undefined)) | null} */
let obtenerTextoUI = null;

/**
 * Texto de content.js, o el de respaldo si la clave no existe o está vacía.
 *
 * @param {string} ruta Ej.: 'resultados.montoFinal.titulo'.
 * @param {string} respaldo
 * @returns {string}
 */
function texto(ruta, respaldo) {
  const valor = obtenerTextoUI?.(ruta);
  return typeof valor === 'string' ? valor : respaldo;
}

/**
 * Agenda el anuncio breve del resultado en #anuncio-resultados (aria-live="polite").
 * Reemplaza al aria-live que estaba en toda la sección (A-10): así el lector de pantalla
 * lee una sola frase cuando el usuario deja de mover el control, y no las 4 tarjetas
 * con cada paso del slider.
 *
 * @param {ResumenSimulacion} resumen
 * @returns {void}
 */
function anunciarResumen(resumen) {
  if (primerResumen) {
    primerResumen = false;
    return;
  }
  clearTimeout(temporizadorAnuncio);
  temporizadorAnuncio = setTimeout(() => {
    const anuncio = document.querySelector(SELECTORES.anuncio);
    if (!anuncio) return;
    anuncio.textContent =
      `${texto('resultados.montoFinal.titulo', 'Monto final')}: ${formatearCLP(resumen.montoConAportes)}. ` +
      `${texto('resultados.desglose.interesGenerado', 'Interés generado')}: ${formatearCLP(resumen.interesGenerado)}.`;
  }, ESPERA_ANUNCIO_MS);
}

/**
 * Actualiza las cuatro tarjetas. Cada elemento [data-output="campo"] recibe el valor
 * formateado del campo homónimo de ResumenSimulacion (formatos en FORMATO_RESUMEN):
 *  - Monto final:      montoConAportes, montoSinAportes, valorFuturoAportes
 *  - Duplicación:      tiempoDuplicacion vs. regla72
 *  - Tasa requerida:   tasaParaDuplicar, tasaMensualParaDuplicar
 *  - Desglose:         totalAportado vs. interesGenerado
 * Después agenda el anuncio para lectores de pantalla (A-10).
 *
 * @param {ResumenSimulacion} resumen
 * @returns {void}
 */
export function renderizarResumen(resumen) {
  for (const salida of document.querySelectorAll(SELECTORES.salidas)) {
    const campo = /** @type {HTMLElement} */ (salida).dataset.output ?? '';
    if (Object.hasOwn(FORMATO_RESUMEN, campo) && campo in resumen) {
      salida.textContent = FORMATO_RESUMEN[campo](resumen[/** @type {keyof ResumenSimulacion} */ (campo)]);
    }
  }
  anunciarResumen(resumen);
}

/** Etiqueta de la columna «Periodo» según la vista. */
const ETIQUETA_PERIODO = Object.freeze({ [MODOS_TABLA.MENSUAL]: 'Mes', [MODOS_TABLA.ANUAL]: 'Año' });

/**
 * Reconstruye el <tbody> de #tabla-saldos.
 * Columnas: periodo | sin aportes | con aportes | total aportado | interés generado.
 * El periodo va en <th scope="row"> («Mes 12» o «Año 1») y los montos en CLP sin decimales.
 * Usa un DocumentFragment: en modo mensual puede haber hasta 481 filas.
 *
 * @param {FilaMensual[] | FilaAnual[]} filas Serie mensual o anual (main.js decide cuál).
 * @param {ModoTabla} modo Determina la etiqueta de la columna "Periodo" (Mes k / Año a).
 * @returns {void}
 */
export function renderizarTabla(filas, modo) {
  const cuerpo = document.querySelector(SELECTORES.cuerpoTabla);
  if (!cuerpo) return;
  const anual = modo === MODOS_TABLA.ANUAL;

  const fragmento = document.createDocumentFragment();
  for (const fila of filas) {
    const tr = document.createElement('tr');
    const periodo = document.createElement('th');
    periodo.scope = 'row';
    const anio = 'anio' in fila ? fila.anio : fila.k / 12;
    periodo.textContent = `${ETIQUETA_PERIODO[modo]} ${anual ? anio : fila.k}`;
    tr.append(periodo);

    for (const monto of [fila.saldoSinAportes, fila.saldoConAportes, fila.totalAportado, fila.interesGenerado]) {
      const celda = document.createElement('td');
      celda.textContent = formatearCLP(monto);
      tr.append(celda);
    }
    fragmento.append(tr);
  }
  cuerpo.replaceChildren(fragmento);
}

/**
 * Marca el radio de la vista de la tabla que corresponde a `modo`.
 * main.js lo llama al iniciar para que el radio coincida con su estado, aunque el
 * navegador haya recordado otra opción al recargar la página.
 *
 * @param {ModoTabla} modo
 * @returns {void}
 */
export function establecerModoTabla(modo) {
  for (const opcion of document.querySelectorAll(SELECTORES.modoTabla)) {
    const input = /** @type {HTMLInputElement} */ (opcion);
    input.checked = input.value === modo;
  }
}

/**
 * Inserta los textos de content.js en el HTML:
 *  - [data-content="ruta"]        → textContent = texto, si obtenerTexto(ruta) devuelve un string.
 *  - [data-content-lista="ruta"]  → reemplaza los hijos por un <li> por cada string del arreglo.
 * Si obtenerTexto devuelve undefined (clave inexistente o vacía), el elemento conserva su
 * texto de respaldo del HTML. Los items de lista que no son string se omiten.
 *
 * Ojo: textContent reemplaza todo el contenido del elemento, así que un [data-content]
 * debe contener solo texto (para mezclar texto y controles, envolver el texto en un <span>).
 *
 * @param {(ruta: string) => (string | string[] | undefined)} obtenerTexto Función de content.js.
 * @returns {void}
 */
export function renderizarContenido(obtenerTexto) {
  obtenerTextoUI = obtenerTexto; // también arma el anuncio de resultados (anunciarResumen)
  for (const elemento of document.querySelectorAll(SELECTORES.contenido)) {
    const texto = obtenerTexto(elemento.dataset.content);
    if (typeof texto === 'string') elemento.textContent = texto;
  }

  for (const lista of document.querySelectorAll(SELECTORES.contenidoLista)) {
    const items = obtenerTexto(lista.dataset.contentLista);
    if (!Array.isArray(items)) continue;

    const fragmento = document.createDocumentFragment();
    for (const item of items) {
      if (typeof item !== 'string') continue;
      const li = document.createElement('li');
      li.textContent = item;
      fragmento.append(li);
    }
    lista.replaceChildren(fragmento);
  }
}

/**
 * Muestra los comandos de verificación GeoGebra en <pre id="geogebra-comandos">, uno por
 * línea, en el orden de las instrucciones de content.js: f(x), L y las dos listas de puntos.
 * El texto va con textContent; cada línea se pega tal cual en la barra de entrada de GeoGebra.
 *
 * @param {ComandosGeoGebra} comandos Generados por chartManager.generarComandosGeoGebra().
 * @returns {void}
 */
export function renderizarComandosGeoGebra(comandos) {
  const destino = document.querySelector(SELECTORES.geogebra);
  if (!destino) return;
  destino.textContent = [
    comandos.funcionSinAportes,
    comandos.iteracionConAportes,
    comandos.puntosSinAportes,
    comandos.puntosConAportes,
  ].join('\n');
}

/**
 * Muestra el aviso en #mensaje-error (role="alert"), o lo oculta si mensaje es ''.
 * El texto se asigna con textContent, así que un mensaje de error nunca se interpreta como HTML.
 *
 * @param {string} mensaje Texto del aviso; '' lo limpia y agrega el atributo hidden.
 * @returns {void}
 */
export function mostrarError(mensaje) {
  const aviso = document.querySelector(SELECTORES.error);
  if (!aviso) return;

  aviso.textContent = mensaje;
  aviso.hidden = mensaje === '';
}

// ─────────────────────────────────────────────────────────────────────────────
// Formateadores (únicos puntos de redondeo de la app)
//  - Decimales fijos: mínimo = máximo (AUDITORIA · A-14), así '$1.647.009,50' no queda como '…,5'.
//  - useGrouping 'always': punto de miles también en 4 cifras ('$5.000') en cualquier navegador.
//  - Unidad separada con espacio no separable (U+00A0): '13,94 %' y '13,9 años' no se cortan en dos líneas.
// ─────────────────────────────────────────────────────────────────────────────

/** Espacio no separable entre el número y su unidad. */
const ESPACIO_FIJO = ' ';

/** Caché de Intl.NumberFormat: crearlos es costoso y la tabla formatea cientos de celdas. */
const formateadores = new Map();

/**
 * Devuelve (y guarda) un Intl.NumberFormat 'es-CL' para la configuración pedida.
 *
 * @param {'moneda' | 'numero'} tipo
 * @param {number} decimales Entero ≥ 0.
 * @returns {Intl.NumberFormat}
 */
function formateador(tipo, decimales) {
  const clave = `${tipo}:${decimales}`;
  if (!formateadores.has(clave)) {
    formateadores.set(
      clave,
      new Intl.NumberFormat(FORMATO.locale, {
        ...(tipo === 'moneda' ? { style: 'currency', currency: FORMATO.moneda } : {}),
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales,
        useGrouping: 'always',
      }),
    );
  }
  return formateadores.get(clave);
}

/**
 * Formatea un monto en pesos chilenos.
 *
 * @param {number} valor Monto en CLP.
 * @param {number} [decimales=0] 0 en tarjetas/tabla; 2 para comparar con los casos de la Etapa 2.
 * @returns {string} Ej.: 1647009.4977 → '$1.647.009' (o '$1.647.009,50' con 2 decimales). '—' si no es finito.
 */
export function formatearCLP(valor, decimales = 0) {
  if (!Number.isFinite(valor)) return '—';
  return formateador('moneda', decimales).format(valor);
}

/**
 * Formatea un monto en forma abreviada para el eje del gráfico, donde el espacio es poco.
 *
 * @param {number} valor Monto en CLP.
 * @returns {string} Ej.: 10000000 → '$10 M'; 2500000 → '$2,5 M'; 500000 → '$500 mil'; 0 → '$0'. '—' si no es finito.
 */
export function formatearCLPCompacto(valor) {
  if (!Number.isFinite(valor)) return '—';
  const numero = (/** @type {number} */ n) => formateador('numero', Number.isInteger(n) ? 0 : 1).format(n);
  const abs = Math.abs(valor);
  if (abs >= 1e6) return `$${numero(valor / 1e6)}${ESPACIO_FIJO}M`;
  if (abs >= 1e3) return `$${numero(valor / 1e3)}${ESPACIO_FIJO}mil`;
  return formatearCLP(valor);
}

/**
 * Formatea una tasa decimal como porcentaje.
 *
 * @param {number} tasa Decimal, ej. 0.139433.
 * @param {number} [decimales=2]
 * @returns {string} Ej.: 0.139433 → '13,94 %' (con espacio no separable). '—' si no es finita.
 */
export function formatearPorcentaje(tasa, decimales = 2) {
  if (!Number.isFinite(tasa)) return '—';
  return `${formateador('numero', decimales).format(tasa * 100)}${ESPACIO_FIJO}%`;
}

/**
 * Formatea una cantidad de años.
 *
 * @param {number} anios Puede ser Infinity (tasa 0 %).
 * @param {number} [decimales=1]
 * @returns {string} Ej.: 13.8918 → '13,9 años'; 1 con 0 decimales → '1 año'; Infinity → 'No se duplica'.
 */
export function formatearAnios(anios, decimales = 1) {
  if (!Number.isFinite(anios)) return 'No se duplica';
  const unidad = decimales === 0 && Math.round(anios) === 1 ? 'año' : 'años';
  return `${formateador('numero', decimales).format(anios)}${ESPACIO_FIJO}${unidad}`;
}
