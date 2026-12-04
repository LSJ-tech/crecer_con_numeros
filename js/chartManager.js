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

/**
 * Colores del gráfico, leídos de las variables CSS del tema activo.
 * @typedef {Object} ColoresGrafico
 * @property {string} sinAportes
 * @property {string} conAportes
 * @property {string} texto
 * @property {string} textoSuave
 * @property {string} borde
 * @property {string} superficie
 */

/** Instancia única de Chart (estado privado del módulo). @type {any} */
let grafico = null;

/** Colores vigentes; los usan los plugins al dibujar. @type {ColoresGrafico | null} */
let colores = null;

/** true cuando ya se escucha el cambio de tema del sistema (se registra una sola vez). */
let escuchandoTema = false;

/**
 * Lee un color definido en :root para mantener una sola paleta (CSS).
 *
 * @param {string} nombreVariable Ej.: '--color-serie-sin-aportes'.
 * @returns {string} Valor CSS sin espacios, ej. '#2563eb'.
 */
function leerColorCSS(nombreVariable) {
  return getComputedStyle(document.documentElement).getPropertyValue(nombreVariable).trim();
}

/**
 * Lee de styles.css los colores del tema activo (claro u oscuro).
 * @returns {ColoresGrafico}
 */
function leerColores() {
  return {
    sinAportes: leerColorCSS('--color-serie-sin-aportes'),
    conAportes: leerColorCSS('--color-serie-con-aportes'),
    texto: leerColorCSS('--color-texto'),
    textoSuave: leerColorCSS('--color-texto-suave'),
    borde: leerColorCSS('--color-borde'),
    superficie: leerColorCSS('--color-superficie'),
  };
}

/**
 * Aplica los colores del tema activo a las curvas, ejes y leyenda (A-17).
 * Los textos van con los colores de texto; el color de cada serie queda solo en su línea.
 * @returns {void}
 */
function aplicarColores() {
  if (!grafico) return;
  colores = leerColores();
  const [sinAportes, conAportes] = grafico.data.datasets;
  for (const [serie, color] of [[sinAportes, colores.sinAportes], [conAportes, colores.conAportes]]) {
    serie.borderColor = color;
    serie.backgroundColor = color;
    serie.pointHoverBackgroundColor = color;
    serie.pointHoverBorderColor = colores.superficie; // anillo de 2 px que separa el punto de la otra curva
  }
  const { x, y } = grafico.options.scales;
  for (const eje of [x, y]) {
    eje.ticks.color = colores.textoSuave;
    eje.title.color = colores.textoSuave;
    eje.grid.color = colores.borde;
    eje.border.color = colores.borde;
  }
  grafico.options.plugins.legend.labels.color = colores.texto;
}

/**
 * Distancia entre marcas del eje X, en meses: como máximo unas 10 marcas, en años enteros.
 * Con 1 o 2 años, una marca por trimestre.
 *
 * @param {number} meses Último mes de la serie (n).
 * @returns {number}
 */
function pasoEjeX(meses) {
  if (meses <= 24) return 3;
  return 12 * Math.ceil(meses / 120);
}

/**
 * Plugin: línea guía vertical en el mes que señala el tooltip, bajo las curvas.
 */
const lineaGuia = {
  id: 'lineaGuia',
  /** @param {any} chart */
  beforeDatasetsDraw(chart) {
    const activos = chart.tooltip?.getActiveElements() ?? [];
    if (activos.length === 0 || !colores) return;
    const { ctx, chartArea } = chart;
    const x = activos[0].element.x;
    ctx.save();
    ctx.strokeStyle = colores.textoSuave;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

/** Ancho mínimo del gráfico (px) para mostrar el nombre de cada curva en el margen derecho. */
const ANCHO_MINIMO_ETIQUETAS = 480;

/** Separación vertical mínima entre los nombres del margen (px). */
const ALTO_ETIQUETA = 16;

/** Fuente de los nombres del margen; la familia se completa al crear el gráfico. */
let fuenteEtiquetas = '600 12px sans-serif';

/** Ancho que ocupan los nombres del margen (px); se mide al crear el gráfico. */
let anchoEtiquetas = 0;

/**
 * true si el gráfico es lo bastante ancho para el margen con los nombres.
 * En pantallas angostas se quita: la leyenda de arriba ya identifica cada curva.
 * @param {any} chart
 * @returns {boolean}
 */
function hayEspacioParaEtiquetas(chart) {
  return chart.width >= ANCHO_MINIMO_ETIQUETAS;
}

/**
 * Plugin: en gráficos angostos (celular) oculta el título del eje Y para dejar más ancho
 * a las curvas; los montos del eje ya llevan «$». Corre antes de cada actualización,
 * incluida la que hace Chart.js al cambiar el tamaño de la ventana.
 */
const ajustePorAncho = {
  id: 'ajustePorAncho',
  /** @param {any} chart */
  beforeUpdate(chart) {
    chart.options.scales.y.title.display = hayEspacioParaEtiquetas(chart);
  },
};

/**
 * Plugin: nombre de cada curva en el margen derecho, a la altura de su último punto,
 * además de la leyenda. Va fuera del área de las líneas, así que ninguna curva lo tapa;
 * si dos nombres quedan muy juntos (por ejemplo, con aporte 0 las curvas coinciden),
 * el de abajo se corre hacia abajo para no chocar.
 */
const etiquetasFinales = {
  id: 'etiquetasFinales',
  /** @param {any} chart */
  afterDatasetsDraw(chart) {
    if (!colores || !hayEspacioParaEtiquetas(chart)) return;
    const { ctx, chartArea } = chart;
    const finales = chart.data.datasets
      .map((serie, indice) => ({ texto: serie.label, punto: chart.getDatasetMeta(indice).data.at(-1) }))
      .filter(({ punto }, indice) => punto && chart.isDatasetVisible(indice))
      .sort((a, b) => a.punto.y - b.punto.y); // de arriba hacia abajo en la pantalla

    ctx.save();
    ctx.font = fuenteEtiquetas;
    ctx.fillStyle = colores.texto;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let ultimoY = -Infinity;
    for (const { texto, punto } of finales) {
      const y = Math.min(Math.max(punto.y, ultimoY + ALTO_ETIQUETA, chartArea.top), chartArea.bottom);
      ctx.fillText(texto, chartArea.right + 8, y);
      ultimoY = y;
    }
    ctx.restore();
  },
};

/**
 * Crea el gráfico de líneas vacío con dos datasets: [0] "Sin aportes", [1] "Con aportes".
 *
 * - Rendimiento con sliders y hasta 481 puntos: sin animación, sin puntos dibujados
 *   (solo al pasar el mouse) y datos ya en formato {x, y} (`parsing: false`).
 * - Un solo eje Y en CLP. Eje X lineal en meses, con marcas en años enteros.
 * - Tooltip de los dos saldos en el mismo mes, con línea guía y montos en CLP.
 * - Leyenda arriba y, si el gráfico mide 480 px o más, el nombre de cada curva en el
 *   margen derecho, a la altura de su último punto.
 * - Colores desde styles.css; si cambia el tema del sistema, se vuelven a leer (A-17).
 * - Si se llama de nuevo, reemplaza el gráfico anterior.
 *
 * @param {HTMLCanvasElement} canvas   Elemento `#grafico-saldos`.
 * @param {EtiquetasGrafico}  etiquetas Textos de ejes y leyenda.
 * @param {(monto: number) => string} formatearMonto Formateador CLP de uiController
 *   (tooltip); chartManager no formatea por su cuenta.
 * @param {(monto: number) => string} [formatearEje] Formateador abreviado para las marcas del
 *   eje Y ('$10 M'). Si falta, el eje usa `formatearMonto`.
 * @returns {void}
 * @throws {TypeError} Si `window.Chart` no existe (el CDN no cargó): main.js muestra un aviso.
 */
export function crearGrafico(canvas, etiquetas, formatearMonto, formatearEje = formatearMonto) {
  const Chart = /** @type {any} */ (globalThis).Chart;
  if (typeof Chart !== 'function') {
    throw new TypeError('Chart.js no está disponible: no se pudo cargar desde el CDN.');
  }
  destruirGrafico();

  const serie = (/** @type {string} */ nombre) => ({
    label: nombre,
    data: [],
    borderWidth: 2,
    pointRadius: 0,
    pointHitRadius: 8,
    pointHoverRadius: 5,
    pointHoverBorderWidth: 2,
    tension: 0,
  });
  const familia = getComputedStyle(canvas).fontFamily;
  fuenteEtiquetas = `600 12px ${familia}`;
  const medidor = canvas.getContext('2d');
  if (medidor) {
    medidor.font = fuenteEtiquetas;
    anchoEtiquetas = Math.ceil(
      Math.max(...[etiquetas.serieSinAportes, etiquetas.serieConAportes].map((texto) => medidor.measureText(texto).width)),
    );
  }
  const eje = (/** @type {string} */ titulo) => ({
    title: { display: true, text: titulo, font: { family: familia, size: 12, weight: 600 } },
    ticks: { font: { family: familia, size: 12 } },
    grid: {},
    border: {},
  });

  grafico = new Chart(canvas, {
    type: 'line',
    data: { datasets: [serie(etiquetas.serieSinAportes), serie(etiquetas.serieConAportes)] },
    options: {
      responsive: true,
      maintainAspectRatio: false, // ocupa el alto de .grafico__lienzo
      animation: false,
      parsing: false,
      normalized: true,
      interaction: { mode: 'index', intersect: false },
      // Margen derecho para los nombres de las curvas, solo si el gráfico es ancho.
      layout: {
        padding: (/** @type {any} */ contexto) => ({
          top: 12,
          right: hayEspacioParaEtiquetas(contexto.chart) ? anchoEtiquetas + 16 : 8,
        }),
      },
      scales: {
        x: {
          ...eje(etiquetas.ejeX),
          type: 'linear',
          min: 0,
          ticks: { font: { family: familia, size: 12 }, precision: 0, maxRotation: 0 },
          grid: { display: false },
        },
        y: {
          ...eje(etiquetas.ejeY),
          beginAtZero: true,
          grace: '5%', // aire sobre la curva más alta
          ticks: { font: { family: familia, size: 12 }, maxTicksLimit: 6, callback: (valor) => formatearEje(Number(valor)) },
          border: { display: false },
        },
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'start',
          labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 12, font: { family: familia, size: 13 } },
        },
        tooltip: {
          usePointStyle: true,
          boxPadding: 4,
          padding: 10,
          titleFont: { family: familia, size: 12, weight: 600 },
          bodyFont: { family: familia, size: 13 },
          callbacks: {
            title: (/** @type {any[]} */ items) => `${etiquetas.ejeX} ${items[0]?.parsed.x ?? ''}`,
            label: (/** @type {any} */ item) => `${item.dataset.label}: ${formatearMonto(item.parsed.y)}`,
          },
        },
      },
    },
    plugins: [ajustePorAncho, lineaGuia, etiquetasFinales],
  });
  aplicarColores();
  grafico.update('none');

  if (!escuchandoTema) {
    escuchandoTema = true;
    // Tema del sistema (claro ↔ oscuro): releer las variables CSS y redibujar.
    globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', () => {
      aplicarColores();
      grafico?.update('none');
    });
    // Tema elegido con el botón de la portada (data-tema en <html>): releer colores y redibujar.
    new MutationObserver(() => {
      aplicarColores();
      grafico?.update('none');
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
    // La fuente Inter puede terminar de cargar después del primer dibujo: redibujar con ella.
    void document.fonts?.ready.then(() => grafico?.update('none'));
  }
}

/**
 * Reemplaza los datos de ambas curvas y redibuja. Si el gráfico no existe (Chart.js
 * no cargó), no hace nada: main.js ya avisó y la tabla tiene los mismos valores.
 *
 * Eje X: mes k (0..n).   Eje Y: saldo en CLP.
 *  - dataset[0] ← fila.saldoSinAportes   (C(k) = P(1 + i)^k)
 *  - dataset[1] ← fila.saldoConAportes   (C(k+1) = C(k)(1 + i) + M)
 *
 * @param {FilaMensual[]} serieMensual Serie de largo n + 1.
 * @returns {void}
 */
export function actualizarGrafico(serieMensual) {
  if (!grafico) return;
  const [sinAportes, conAportes] = grafico.data.datasets;
  sinAportes.data = serieMensual.map((fila) => ({ x: fila.k, y: fila.saldoSinAportes }));
  conAportes.data = serieMensual.map((fila) => ({ x: fila.k, y: fila.saldoConAportes }));

  const meses = serieMensual.at(-1)?.k ?? 0;
  const { x } = grafico.options.scales;
  x.max = meses;
  x.ticks.stepSize = pasoEjeX(meses);
  grafico.update('none');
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
  grafico?.destroy();
  grafico = null;
}
