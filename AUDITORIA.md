<!--
  NOTA PARA ASISTENTES DE IA (Claude, Copilot, ChatGPT, Gemini, Cursor, Codex u otro):
  Este archivo es la auditoría VIVA del proyecto y debe mantenerse al día.
  Cada vez que hagas un cambio en el repositorio, en el MISMO commit:
    1. Actualiza aquí el estado de los hallazgos que tu cambio cierra (§3) y agrega los nuevos que detectes.
       Si tu cambio completa una tarea de §5, márcala con [x] y agrega "✅ AAAA-MM-DD".
       Trabaja las tareas de tu integrante en orden de prioridad (P1 → P2 → P3).
    2. Agrega una línea al Registro (§8): fecha · persona (+ IA usada) · qué cambió.
    3. Actualiza README.md si cambia un comportamiento, un contrato, un comando o la Hoja de ruta.
    4. Sigue las reglas de AGENTS.md: cada archivo tiene dueño, push directo solo a dev,
       git pull --rebase y npm test antes de cada push, y NUNCA --force (las ramas no tienen protección).
  No borres hallazgos ni renumeres IDs. No marques nada como resuelto sin evidencia (commit, salida de npm test o captura).
-->

# Auditoría del proyecto · Crecer con números

| | |
|---|---|
| **Auditoría inicial** | 2026-11-20 · Logan Silva con Claude (Opus 5.5) |
| **Última actualización** | 2026-12-04 · Logan: mejoras de frontend (A-28); entrega `v1.0.0` en `main` y publicada en GitHub Pages; presentación de la Etapa 3 actualizada (A-27 sigue parcial) y retirada la de la Etapa 2 |
| **Versión auditada** | `v0.1.0` (desarrollo en `dev`; motor implementado y validado localmente) |
| **Alcance** | Código (`js/`, `index.html`, `css/`), pruebas (`tests/`), configuración, documentos de `docs/` (Etapas 1 y 2 y presentación) y configuración del repositorio en GitHub |

## Índice

1. [Cómo mantener este documento](#1-cómo-mantener-este-documento)
2. [Resumen](#2-resumen)
3. [Hallazgos](#3-hallazgos)
4. [Detalle de cada hallazgo](#4-detalle-de-cada-hallazgo)
5. [Tareas por integrante (en orden de prioridad)](#5-tareas-por-integrante-en-orden-de-prioridad)
6. [Verificación matemática](#6-verificación-matemática)
7. [Lo que está bien](#7-lo-que-está-bien)
8. [Registro de cambios](#8-registro-de-cambios)

---

## 1. Cómo mantener este documento

Este archivo es **compartido**: cualquiera de los 4 lo actualiza en el commit de su propio cambio. Así la auditoría refleja siempre el estado real de `dev`.

- **Al cerrar un hallazgo:** cambia su estado a `✅ Resuelto · AAAA-MM-DD`. No lo borres.
- **Si un hallazgo no aplica:** `⛔ Descartado · AAAA-MM-DD`, con la razón en una frase en el detalle (§4).
- **Si el equipo decide no corregirlo:** `⚠️ Riesgo aceptado · AAAA-MM-DD`, con la decisión y cómo se mitiga en el detalle.
- **Si queda a medias:** `🟨 Parcial`, con lo que falta en el detalle.
- **Hallazgo nuevo:** usa el siguiente ID libre (`A-27`, `A-28`…). Agrégalo a la tabla de §3 y su detalle a §4, con **evidencia** (archivo y línea) y **solución propuesta**.
- **Al terminar una tarea de §5:** márcala `- [x]` y agrega `✅ AAAA-MM-DD`. Marca solo tus propias tareas.
- **Si dos personas editan este archivo al mismo tiempo:** al hacer `git pull --rebase`, el conflicto típico es en el Registro. Conserva **ambas** líneas.
- **Siempre:** una línea en el [Registro](#8-registro-de-cambios).
- **Si cambia `js/mathEngine.js` o `tests/validationCases.js`:** vuelve a correr `npm test` y revisa la tabla de §6.

Severidad: 🔴 crítico (bloquea al equipo o afecta la nota) · 🟠 importante · 🟡 menor.

## 2. Resumen

El andamiaje está bien diseñado: contratos claros, módulos que no se pisan y una matemática **verificada**, porque todos los casos A–E coinciden con las fórmulas (§6). Los riesgos al 2026-11-20 están en tres frentes:

1. **Repositorio:** Maximiliano aún no tiene acceso (A-01).
2. **Coherencia académica:** ✅ resuelta el 2026-11-20. La presentación y las Tablas de las Etapas 1 y 2 ya describen el mismo producto, con las mismas fórmulas, cifras y referencias (A-04, A-05, A-18). Falta que el video use la presentación y la frase corregida.
3. **Ruta crítica:** ✅ el motor matemático ya está implementado y los 32 casos de validación están OK (A-23). Falta la verificación cruzada de las curvas con el equipo.
4. **Etapa 3 (2026-11-23):** la presentación de 11 diapositivas ya está en `docs/` (A-27). Faltan la captura real de la app, que el grupo confirme la Gantt, el mapa TFL y el reparto, y grabar el video.

## 3. Hallazgos

| ID | Sev. | Área | Hallazgo | Dueño | Estado |
|---|:---:|---|---|---|---|
| A-01 | 🔴 | Repo | Maximiliano no tiene acceso: su invitación está pendiente | Maximiliano | ✅ Resuelto · 2026-12-01 |
| A-02 | 🔴 | Repo | No existía `dev` y la rama por defecto era `main` | Logan | ✅ Resuelto · 2026-11-20 · PR #2 |
| A-03 | 🔴 | Repo | `CODEOWNERS` con un solo dueño por archivo habría bloqueado los PR | Los 4 | ⛔ Descartado · 2026-11-20 |
| A-04 | 🔴 | Docs | La presentación (`.pptx`) describe otro producto, con otras referencias y otro cronograma | Logan + Gianni | ✅ Resuelto · 2026-11-20 |
| A-05 | 🔴 | Docs | Etapa 2, respuesta 4: «Los aportes suman $6.000.000, por lo que el interés es $2.411.123,47» no cuadra | Logan | ✅ Resuelto · 2026-11-20 |
| A-06 | 🟠 | QA | `npm test` termina en verde aunque el validador no exista | Maximiliano | ✅ Resuelto · 2026-12-01 |
| A-07 | 🟠 | QA | El caso borde X3 (`Infinity`) nunca puede pasar con el contrato actual | Maximiliano | ✅ Resuelto · 2026-12-01 |
| A-08 | 🟠 | QA | El patrón sugerido para X5 convierte un PENDIENTE en FALLA | Maximiliano | ✅ Resuelto · 2026-12-01 |
| A-09 | 🟠 | UX | Las tarjetas de duplicación y de tasa no cambian al mover el aporte `M` | Logan + Camilo | ✅ Resuelto · 2026-12-01 |
| A-10 | 🟠 | Accesibilidad | `aria-live` sobre toda la sección de resultados | Camilo | ✅ Resuelto · 2026-12-01 |
| A-11 | 🟠 | Seguridad | Chart.js se carga desde el CDN sin `integrity` (SRI) | Camilo | ✅ Resuelto · 2026-11-30 |
| A-12 | 🟠 | Repo | No había CI que corriera las pruebas | Los 4 | ✅ Resuelto · 2026-11-20 · PR #2 |
| A-13 | 🟠 | Repo | GitHub Pages no está activado (el README promete la URL) | Logan | ✅ Resuelto · 2026-11-20 |
| A-14 | 🟡 | UI | Detalles de `Intl.NumberFormat` en los formateadores | Camilo | ✅ Resuelto · 2026-11-30 |
| A-15 | 🟡 | UI | La tabla mensual llega a 481 filas con 40 años | Camilo | ✅ Resuelto · 2026-12-01 |
| A-16 | 🟡 | UI | El slider de capital tiene 10.000 posiciones y le falta `aria-valuetext` | Camilo | 🟨 Parcial |
| A-17 | 🟡 | UI | Los colores del gráfico no cambian si el sistema cambia de tema | Camilo | ✅ Resuelto · 2026-12-01 |
| A-18 | 🟡 | Docs | Citas APA: referencias sin cita en el texto y años sin a/b | Logan | ✅ Resuelto · 2026-11-20 |
| A-19 | 🟡 | Docs | `TODO` del README: curso, institución, docente y enlace | Logan | ✅ Resuelto · 2026-11-20 |
| A-20 | 🟡 | Repo | Nombres `(1)` en `docs/`, falta `LICENSE` y no se borró la rama `chore/scaffolding` | Logan | 🟨 Parcial |
| A-21 | 🟡 | Privacidad | Repo público con correos institucionales en los commits | Cada integrante | Pendiente (opcional) |
| A-22 | 🟡 | Contenido | `content.js`: 14 textos y 6 listas vacías | Logan | ✅ Resuelto · 2026-11-20 |
| A-23 | 🟠 | Motor | `mathEngine.js` sin implementar (14 funciones): es la ruta crítica | Gianni | ✅ Resuelto · 2026-12-01 |
| A-24 | 🟠 | Repo | `main` y `dev` sin protección: cualquiera puede subir a `main` o hacer force-push | Los 4 | ⚠️ Riesgo aceptado · 2026-11-20 |
| A-25 | 🟡 | Docs | Etapa 2: la cursiva de las fuentes estaba guardada con un formato inválido de Word | Logan | ✅ Resuelto · 2026-11-20 |
| A-26 | 🟡 | Accesibilidad | SonarCloud: el `canvas` del gráfico y el contenedor de la tabla usan atributos ARIA que marca como *code smell* | Camilo + Logan | 🟨 Parcial |
| A-27 | 🔴 | Docs | Etapa 3: el enunciado exige 11 diapositivas en orden fijo y la presentación de la Etapa 2 no las cubría | Logan + Los 4 | 🟨 Parcial |
| A-28 | 🟡 | UI | Revisión del frontend: tabla anual con filas ocultas, montos sin separador de miles al escribir, controles táctiles chicos, eje del gráfico recargado y sin favicon ni metadatos | Camilo (cambios hechos por Logan) | ✅ Resuelto · 2026-12-04 |

## 4. Detalle de cada hallazgo

### A-01 · Maximiliano no tiene acceso al repositorio 🔴 · ✅

- **Evidencia:** la invitación a `true-max-02` (permiso *write*) sigue pendiente desde el 2026-11-16. Mientras no la acepte, no puede hacer push.
- **Solución:** Maximiliano acepta en <https://github.com/LSJ-tech/crecer_con_numeros/invitations> o desde el correo de GitHub. Las invitaciones vencen a los 7 días; si vence, Logan la reenvía en *Settings → Collaborators*.
- **Resuelto (2026-12-01):** Maximiliano hizo push a `dev` desde su equipo (los 3 commits de QA del 2026-12-01) y GitHub los aceptó, con el CI en ✔. Tiene permiso de escritura.

### A-02 · Rama de trabajo `dev` 🔴 · ✅

- **Evidencia:** en GitHub solo existían `main` y `chore/scaffolding`, y `main` era la rama por defecto.
- **Solución aplicada:** se creó `dev` desde `main` y quedó como rama por defecto. Es la rama de trabajo diaria y los 4 hacen push directo ahí (CONTRIBUTING §2). `main` solo se actualiza al cerrar una entrega. La protección de ramas se trata en A-24.

### A-03 · Diseño de `CODEOWNERS` 🔴 · ⛔ Descartado

- **Evidencia:** el diseño original daba un solo dueño por archivo y pedía activar «Require review from Code Owners». GitHub no cuenta la aprobación del autor del PR, así que cada persona habría quedado bloqueada en sus propios PR.
- **Descartado (2026-11-20):** el equipo decidió que nadie aprueba los cambios de otro (A-24), así que se **eliminó** `.github/CODEOWNERS`. Sin aprobaciones, el problema ya no existe.

### A-04 · La presentación no coincide con el producto 🔴 · ✅

- **Evidencia (original):** `docs/Crecer con números (1).pptx` contradecía a las Etapas 1 y 2 y al código:
  - **Diapositivas 3, 5 y 7:** describen un selector de «qué variable calcular» y cálculos según una **meta** o capital objetivo, con periodicidad configurable. El producto real tiene 4 parámetros fijos (P, r, M, t), capitalización mensual y calcula la **duplicación**.
  - **Diapositivas 6 y 8:** llaman `A` al aporte y usan fórmulas genéricas en `C/P`. El proyecto usa `M` y `C(k)`.
  - **Diapositiva 4:** el cronograma (S2 modelar, S3 diseñar, S4 programar) no coincide con la bitácora de la Etapa 2 (S2 interfaz y programación, S3 pruebas, S4 redacción, S5 video).
  - **Diapositiva 11:** las referencias (OpenStax, Stewart, Gitman, MDN) no son las de las Etapas 1 y 2 (La Tercera, Ministerio de Economía, Lippman, Olivier, Levin).
- **Por qué importa:** si se usa en el video de la semana 5, la profesora verá dos productos distintos.
- **Resuelto (2026-11-20):** ahora es `docs/Presentacion_Crecer_con_numeros.pptx`, con el mismo diseño y 12 diapositivas. **Actualización (2026-12-04):** ese archivo se retiró del repositorio; la presentación vigente es `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx` (A-27).
  - **Diapositiva 2:** el problema usa el dato de Chile de la Etapa 1, y el gráfico pasó a ser el caso A real ($1.000.000 al 5 % durante 20 años → $2.712.640, frente a la «línea recta» de $2.000.000).
  - **Diapositivas 3, 5 y 7:** describen el producto real: 4 controles, monto con y sin aportes, tasa para duplicar y tiempo de duplicación con la regla del 72.
  - **Diapositiva 4:** el cronograma sigue la bitácora (Tabla 3).
  - **Diapositiva 6:** usa la notación `M`, `i = r/12` y `C(k+1)`, y el gráfico es el caso D (S = $7.764.113,97).
  - **Diapositiva 8:** muestra las 4 fórmulas del README §3.
  - **Diapositivas 11 y 12:** traen las 7 referencias de las Etapas 1 y 2 en APA 7.
  - Se descartó agregar un modo «meta» al producto, porque exige cambiar `contracts.js` y no está en las Etapas 1 y 2.

### A-05 · Error de razonamiento en la Etapa 2, respuesta 4 🔴 · ✅

- **Evidencia (original):** `docs/Tabla_Etapa_2_v4 (1).docx` decía: «Los aportes suman $6.000.000, por lo que el interés generado es de $2.411.123,47». Pero 9.411.123,47 − 6.000.000 = **3.411.123,47**. El valor 2.411.123,47 es correcto solo si también se resta el capital inicial: 9.411.123,47 − (1.000.000 + 6.000.000).
- **Estado del código:** correcto. `totalAportado = P + M·n` (README §3.2 y nota en `tests/validationCases.js`).
- **Resuelto (2026-11-20):** `docs/Tabla_Etapa_2_v5.docx` ya dice: «Los aportes mensuales suman $6.000.000; sumando el capital inicial, lo aportado en total es $7.000.000, por lo que el interés generado es de $2.411.123,47». En el video y en la defensa hay que decirlo igual (tarea de Gianni en §5).

### A-06 · `npm test` en verde sin probar nada 🟠 · ✅

- **Evidencia:** [`tests/run.js`](tests/run.js) captura el error y solo muestra una advertencia, así que el proceso sale con código 0. El CI (A-12) queda en verde aunque `validator.js` no exista.
- **Solución:** después de implementar `validator.js`, poner `process.exitCode = 1;` en el `catch`. Los casos PENDIENTE siguen sin hacer fallar la ejecución, porque los cuenta el reporte, no el `catch`.
- **Resuelto (2026-12-01):** `validator.js` ya está implementado y el `catch` de `tests/run.js` muestra el error completo y sale con código 1.
  - Con el motor actual (vacío), `npm test` muestra los 23 casos en PENDIENTE y sale con 0: correcto, porque los stubs están permitidos.
  - Con una copia del validador rota a propósito (fuera del repo), `node tests/run.js` sale con 1.

### A-07 · El caso X3 (`Infinity`) nunca pasa 🟠 · ✅

- **Evidencia:** el JSDoc de `dentroDeTolerancia` exige que ambos números sean finitos. Además, `|Infinity − Infinity|` es `NaN`, y `NaN ≤ tolerancia` es `false` (comprobado en Node). X3 (`tiempoDuplicacion(0) === Infinity`) saldría siempre como FALLA.
- **Solución:** en `dentroDeTolerancia`, devolver `true` si `Object.is(obtenido, esperado)` **antes** de exigir valores finitos, y actualizar su JSDoc. Coordinar con Gianni que el motor devuelva `Infinity` (no `NaN`) cuando r = 0.
- **Resuelto (2026-12-01):** `dentroDeTolerancia` aprueba primero dos números exactamente iguales y recién después exige valores finitos. Se usó `===` en vez de `Object.is` para que `NaN` nunca pase (`Object.is(NaN, NaN)` es `true`). JSDoc actualizado.
  - Comprobado con un motor de prueba (fuera del repo): `Infinity` vs `Infinity` → OK; `NaN` vs `NaN`, `-Infinity` vs `Infinity` y `Infinity` vs `1e308` → no pasan.
  - Falta agregar el caso X3 en `tests/validationCases.js` (tarea P2) y confirmar con Gianni que `tiempoDuplicacion(0)` y `regla72(0)` devuelvan `Infinity`, como ya dice su JSDoc.
  - **Hecho (2026-12-01):** X3 quedó como dos casos, `X3a` (`tiempoDuplicacion(0)`) y `X3b` (`regla72(0)`), para que un `NaN` o un número finito en uno no lo tape el otro. Sigue pendiente la confirmación con Gianni.

### A-08 · X5 puede ocultar un PENDIENTE 🟠 · ✅

- **Evidencia:** el `TODO` sugiere que `calcular` devuelva 1 si `simular()` lanza. Si `calcular` captura **cualquier** error, también captura el `NoImplementadoError` del stub, y el caso sale como FALLA en vez de PENDIENTE.
- **Solución:** relanzar todo lo que no sea `RangeError`:
  ```js
  calcular: (m) => { try { m.simular({ P, r: R, M: 0, t: 0 }); return 0; } catch (e) { if (e instanceof RangeError) return 1; throw e; } }
  ```
- **Resuelto (2026-12-01):** `tests/validationCases.js` tiene la función `lanzaRangeError`, que devuelve 1 con `RangeError`, 0 si no lanza y relanza todo lo demás. La usan `X5a` (t = 0) y `X5b` (P < 0).
  - Comprobado con un motor de prueba (fuera del repo): `simular` sin implementar → PENDIENTE; `simular` que no valida → FALLA; `simular` que lanza `TypeError` → ERROR.

### A-09 · Tarjetas que ignoran el aporte mensual 🟠 · 🟨 Parcial

- **Evidencia:** `tiempoDuplicacion` y `tasaParaDuplicar` son del escenario **sin aportes** (Etapa 2, respuestas 1 y 3). Al mover el slider de `M`, esas tarjetas no cambian y la persona puede creer que es un error.
- **Solución:** Logan escribe `resultados.duplicacion.nota` y `resultados.tasaRequerida.nota` en `content.js` aclarando «Escenario sin aportes: no depende del aporte mensual». Camilo evalúa agregar «(sin aportes)» en el título de la tarjeta.
- **Hecho (2026-11-20):** las dos notas ya están en `content.js` y empiezan con «Escenario sin aportes: depende solo de la tasa / del plazo, no del capital ni del aporte mensual».
- **Hecho (2026-11-30):** `renderizarContenido` ya está implementado y `main.js` lo llama al cargar, así que las dos notas se ven en las tarjetas (comprobado en Edge).
- **Resuelto (2026-12-01):** en vez de cambiar el título, cada tarjeta muestra una etiqueta de color con su escenario: «Sin aportes» (azul) en duplicación y tasa, y «Con aportes» (verde) en monto final y desglose.
  - El texto de la etiqueta sale de `content.js` (`grafico.serieSinAportes` / `serieConAportes`), sin claves nuevas.
  - Las notas siguen en cada tarjeta, dentro del desplegable «¿Qué significa?».

### A-10 · `aria-live` sobre toda la sección de resultados 🟠 · ✅

- **Evidencia:** `index.html`, `<section id="resultados" … aria-live="polite">`. Con cada movimiento del slider, un lector de pantalla volvería a leer las 4 tarjetas.
- **Solución:** quitar `aria-live` de la sección y agregar un `<p class="visualmente-oculto" aria-live="polite">` con un resumen breve (ej.: «Monto final: $9.411.123»), actualizado con *debounce* de unos 500 ms cuando el slider se detiene.
- **Resuelto (2026-12-01):** la sección ya no tiene `aria-live`. El nuevo `<p id="anuncio-resultados" class="visualmente-oculto" aria-live="polite">` recibe «Monto final: $…. Interés generado: $….» 500 ms después del último cambio (`uiController.anunciarResumen`), con los títulos de `content.js`. Al cargar la página no se anuncia nada.
  - Comprobado en Edge: vacío antes de los 500 ms y con el texto correcto después.
  - Es un selector nuevo del contrato DOM (README §4.5).

### A-11 · Chart.js sin SRI 🟠

- **Evidencia:** `index.html` carga `chart.js@4.4.1` desde jsDelivr con `crossorigin` pero sin `integrity` (ya hay un `TODO`). SonarCloud lo confirma: es la **única vulnerabilidad** del proyecto (`Web:S5725`, `index.html:16`) y por ella el código completo tiene nota B en seguridad.
- **Solución:** reemplazar la línea 16 de `index.html` por esta (una línea, sin otros cambios):

  ```html
  <script defer src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.js" integrity="sha384-dug+JxfBvklEQdJ4AYuBBAIScUz0bVN73xpy273gcAwHjb3qI0fXmuYNaNfdyYJG" crossorigin="anonymous"></script>
  ```

- **Cómo se verificó el hash (2026-11-20):** el `chart.umd.js` del CDN es idéntico byte a byte al del paquete oficial de npm (`npm pack chart.js@4.4.1`), y su SHA-256 coincide con el que publica la API de jsDelivr. El SHA-384 se calculó sobre ese archivo. Si algún día se cambia la versión de Chart.js, hay que recalcular el hash.
- **Resuelto (2026-11-30):** la línea quedó en `index.html:16`, en lugar del `TODO`.
  - Antes de aplicarlo, el hash se volvió a calcular sobre el archivo descargado del CDN (`openssl dgst -sha384 -binary | openssl base64 -A`) y coincide.
  - En Edge (headless), la página carga Chart.js con el `integrity` (`typeof Chart === 'function'`). Si el hash no coincidiera, el navegador bloquearía el script.

### A-12 · Sin integración continua 🟠 · ✅

- **Solución aplicada:** `.github/workflows/pruebas.yml` corre `npm test` en cada push a `dev` y `main` (y en los PR opcionales), y marca ✔ o ✘ junto a cada commit. No bloquea el push, porque no hay protección (A-24): quien vea ✘ en su commit lo arregla de inmediato. Solo es útil de verdad cuando se cierre A-06 (cerrado el 2026-12-01).

### A-13 · GitHub Pages no activado 🟠 · ✅

- **Solución propuesta:** activar *Settings → Pages → Deploy from a branch → `main` / `(root)`* y agregar el enlace al README (A-19).
- **Resuelto (2026-11-20):** el sitio está publicado desde `main` / `(root)` en <https://lsj-tech.github.io/crecer_con_numeros/>, con HTTPS obligatorio. Se comprobó que la página, `css/styles.css` y `js/main.js` responden con 200. El enlace está en el README (encabezado y §6).
- **Ojo:** `main` todavía tiene el andamiaje, así que el sitio carga pero no calcula. Se actualiza solo cuando se pase `dev` a `main` en la entrega (tarea de los 4 en §5). **Actualización (2026-12-04):** la entrega `v1.0.0` ya está en `main` y el sitio muestra la app completa.

### A-14 · Detalles de formato con `Intl` 🟡

Comprobado en Node 22 con `es-CL`:

| Llamada | Resultado |
|---|---|
| `currency CLP` sin opciones | `$1.647.009` ✔ |
| `currency CLP` con solo `maximumFractionDigits: 2` | `$1.647.009,5` ✘ (falta `minimumFractionDigits: 2`) |
| `percent` con 2 decimales | `13,94%` (sin espacio; el JSDoc dice `13,94 %`) |

- **Solución:** en `formatearCLP(valor, decimales)`, pasar `minimumFractionDigits` y `maximumFractionDigits` iguales a `decimales`. Decidir si se acepta `13,94%` (y corregir el JSDoc) o se inserta un espacio no separable. Lo importante es ser consistente.
- **Resuelto (2026-11-30):** los tres formateadores de `uiController.js` usan decimales fijos (mínimo = máximo) y `useGrouping: 'always'`, con caché de `Intl.NumberFormat`.
  - Se eligió el espacio no separable, como en el resto de los textos del proyecto («5 %»): `13,94 %` y `13,9 años`. El número y su unidad nunca quedan en líneas distintas.
  - Los valores no finitos muestran `—`, y `formatearAnios(Infinity)` muestra «No se duplica».
  - Comprobado en Node con 13 casos, todos OK: `$1.647.009`, `$1.647.009,50`, `$5.000`, `13,94 %`, `6,95 %`, `13,9 años`, `7,0 años`, `1 año`, `10 años`, `No se duplica`, entre otros.

### A-15 · Tabla mensual de 481 filas 🟡 · ✅

- **Solución:** que la vista **anual** sea la predeterminada en la tabla, o paginar la vista mensual. El gráfico ya muestra el detalle mensual.
- **Resuelto (2026-12-01):** la vista anual («Resumen anual», hasta 41 filas) es la predeterminada en `index.html` y en `main.js`. `uiController.establecerModoTabla` vuelve a marcar el radio al iniciar, por si el navegador recordó otra opción al recargar. La vista mensual sigue disponible: con 40 años dibuja 481 filas con un `DocumentFragment`.

### A-16 · Slider de capital 🟡

- **Evidencia:** el rango va de 0 a 100.000.000 con paso 10.000, es decir, 10.000 posiciones, y es difícil de manejar con el mouse o el teclado. Los lectores de pantalla leen «1000000» sin formato.
- **Solución:** agregar `aria-valuetext` con el monto formateado. Para el paso, discutir en un PR `chore/contracts-*` si el slider usa un paso mayor que el input numérico.
- **Hecho (2026-11-30):** cada slider actualiza su `aria-valuetext` al moverse y al restablecer (`$1.000.000`, `5,00 %`, `10 años`). Comprobado en Edge. Además, el input numérico acepta valores entre los pasos del slider (ej.: `$1.234.567`).
- **Falta:** decidir con el grupo si el slider de capital usa un paso mayor. Eso cambia `contracts.js`, así que hay que avisar antes (CONTRIBUTING §5).

### A-17 · Colores del gráfico y tema 🟡 · ✅

- **Solución:** en `chartManager`, escuchar `matchMedia('(prefers-color-scheme: dark)').addEventListener('change', …)`, volver a leer las variables CSS y llamar a `grafico.update('none')`.
- **Resuelto (2026-12-01):** `chartManager` hace exactamente eso (`aplicarColores`). Los colores de las curvas, los ejes y la leyenda salen de `styles.css`.
  - En modo oscuro, las series pasaron a `#3b82f6` y `#10b981`. Las anteriores quedaban demasiado claras sobre `--color-superficie`: el validador de paletas de la guía de visualización marcó la banda de luminosidad.
  - Las dos paletas (clara y oscura) pasan las 5 comprobaciones del validador: luminosidad, croma, separación para daltonismo (ΔE 24,9 en claro y 25,2 en oscuro, deuteranopía), visión normal y contraste ≥ 3:1 contra la superficie.
  - Comprobado en Edge que el gráfico toma los colores correctos al cargar en claro y en oscuro.
  - **No comprobado:** el cambio de tema con la página ya abierta, porque Edge sin ventana no permite cambiar el tema en ejecución. Basta con probarlo una vez a mano.

### A-18 · Citas APA 🟡 · ✅

- **Evidencia (original):** el README §9 listaba Levin (2022), Lippman (2022a) y Olivier (2022b), pero el texto del README no las citaba. En la Etapa 2 se escribía «Lippman, 2022» y «Olivier, 2022», y cada autor tiene **dos** obras de 2022.
- **Resuelto (2026-11-20):**
  - README §3.1 y §3.2 citan a Levin (2022), Lippman (2022a) y Olivier (2022b).
  - La Etapa 2 usa 2022a/2022b en el texto y en las fuentes (Lippman 2022a = 9.03 y 2022b = 9.09; Olivier 2022a = 9.05 y 2022b = 11.02).
  - El libro de Levin va en tipo oración: *Matemáticas discretas*.
  - La presentación trae las mismas 7 referencias.
- **Hecho (2026-11-20):** `content.js` (`referencias.lista`) tiene las mismas 10 referencias del README §9 (las 7 fuentes y las 3 herramientas), comprobado texto por texto. Si cambia una, se cambia en ambos lados.

### A-19 · `TODO` del README 🟡 · ✅

- **Hecho (PR #2):** se agregaron la carrera (Ingeniería en Informática), la asignatura (MVFM01) y la docente (Giselle Mora Ocares), tomados de la portada de la presentación.
- **Hecho (2026-11-20):** se agregó el enlace a GitHub Pages (A-13).
- **Resuelto (2026-11-20):** Logan confirmó que la institución es INACAP. Está en el README y en el pie de la página (`content.js` → `sitio.pie`), y ya no queda el `TODO`.

### A-20 · Orden del repositorio 🟡 · 🟨 Parcial

- **Hecho (2026-11-20):** los archivos de `docs/` se renombraron sin el sufijo ` (1)`:
  - `Tabla_Etapa_1_Final_v14.docx`
  - `Tabla_Etapa_2_v5.docx`
  - `Presentacion_Crecer_con_numeros.pptx`
- **Hecho (2026-11-20):** se borraron las ramas `chore/scaffolding` y `chore/auditoria-gobernanza`. Antes se comprobó que su contenido ya estaba en `dev`; el único commit que no era ancestro (`fe92fa6`) ya se había aplicado como `8fc2f04`. En GitHub solo quedan `dev` y `main`.
- **Falta:** acordar una licencia con el grupo y agregar `LICENSE` (el README sugiere MIT).

### A-21 · Correos en commits públicos 🟡 (opcional)

- **Evidencia:** el repositorio es público y los commits muestran correos institucionales.
- **Solución (hacia adelante):** cada integrante activa *GitHub → Settings → Emails → Keep my email addresses private* y usa `git config user.email "<id>+<login>@users.noreply.github.com"`. No se recomienda reescribir el historial.

### A-22 · Contenido vacío en `content.js` 🟡

- **Evidencia (script de cruce HTML ↔ `content.js`):**
  - Textos vacíos: `contexto.descripcion`, `parametros.{P,r,M,t}.ayuda`, `resultados.{montoFinal,duplicacion,tasaRequerida}.nota`, `modelos.{sinAportes,conAportes,duplicacion}.descripcion`, `grafico.descripcion`, `grafico.geogebra.instrucciones` y `sitio.pie`.
  - Listas vacías: `contexto.datos`, `modelos.*.formulas`, `supuestos.lista` y `referencias.lista`.
  - Además, `obtenerTexto()` devuelve siempre `undefined`.
- Todas las claves `data-content` del HTML existen en `content.js`. `grafico.ejeX`, `ejeY` y `serie*` no se usan en el HTML porque llegan a `chartManager` a través de `CONTENIDO.grafico`, así que es correcto.
- **Resuelto (2026-11-20):**
  - `obtenerTexto()` recorre la ruta con puntos y devuelve `undefined` si la clave no existe, está vacía o apunta a un grupo. Usa `Object.hasOwn`, así que rutas como `constructor` o `__proto__` no devuelven nada heredado.
  - Están llenos los 14 textos y las 6 listas: contexto, ayudas, notas, modelos, gráfico, GeoGebra, supuestos y referencias. Los textos salen del README §2, §3 y §9 y de la Etapa 2, con las mismas cifras y la frase corregida de los $7.000.000 (A-05).
  - Se comprobó con un script en Node: las 50 claves `data-content` y las 6 `data-content-lista` del HTML devuelven texto, no hay HTML en los textos, las referencias y los supuestos son idénticos a los del README, y las cifras citadas coinciden con las fórmulas.
  - `sitio.pie` incluye la institución, INACAP (A-19).

### A-23 · Motor matemático sin implementar (ruta crítica) 🟠 · ✅

- **Evidencia:** las 14 funciones de `js/mathEngine.js` lanzan `NoImplementadoError`. Mientras eso siga así, todos los casos de Maximiliano quedan en PENDIENTE y Camilo no puede mostrar resultados.
- **Solución:** entregas pequeñas en el orden de §5 (Gianni), empezando por las que desbloquean más casos.
- **Nota (2026-11-30):** la interfaz ya llama a `simular()` al cargar y en cada cambio de un control. Mientras el motor no exista, la página muestra el aviso rojo «mathEngine.simular: no implementado todavía» bajo los parámetros. Desaparece solo cuando `simular()` devuelve un resultado.
- **Resuelto (2026-12-01):** Gianni implementó las 14 funciones en `js/mathEngine.js`: cálculos sin/con aportes, duplicación, validación, simulación y resumen anual. Con Node.js 26.14.0, `npm test` terminó con **32 casos: 32 OK · 0 FALLA · 0 PENDIENTE · 0 ERROR**. El Caso D produce `$9.411.123,47` de monto final, `$7.000.000` aportados y `$2.411.123,47` de interés generado. El cálculo cerrado y la recurrencia coinciden dentro de la tolerancia de 0,01 CLP; `simular()` ya no lanza `NoImplementadoError`.

### A-25 · Cursiva inválida en las fuentes de la Etapa 2 🟡 · ✅

- **Evidencia:** en las 5 fuentes de `docs/Tabla_Etapa_2_v4 (1).docx`, el título del libro en cursiva tenía **dos** bloques de formato (`<w:rPr>`) en el mismo fragmento. Eso no es válido en Word: LibreOffice lo mostraba en cursiva, pero Word puede ignorar la cursiva o reparar el archivo.
- **Resuelto (2026-11-20):** en `docs/Tabla_Etapa_2_v5.docx` cada uno quedó como un solo bloque con cursiva y tamaño 9,5. El archivo pasa la validación de esquema de Office.

### A-24 · Ramas sin protección 🟠 · ⚠️ Riesgo aceptado

- **Decisión del equipo (2026-11-20):** `main` y `dev` quedan sin protección en GitHub para que los 4 puedan hacer push directo. **Nadie aprueba ni revisa los cambios de otro**, y por eso se eliminó `CODEOWNERS` (A-03).
- **Riesgo:**
  - Cualquiera puede subir a `main` por error, o borrar el trabajo de otro con `git push --force`.
  - No hay revisión: un error se ve recién cuando ya está subido, y cada uno responde por lo suyo.
- **Cómo se mitiga:**
  - Las reglas de oro de CONTRIBUTING: solo tus archivos, `git pull --rebase` antes de cada push y **nunca** `--force`. `AGENTS.md` obliga a lo mismo a las IA del equipo.
  - El CI marca ✘ en el commit que rompe las pruebas (A-12).
- **Opción intermedia, si el equipo cambia de idea:** una regla de protección que **solo** bloquee el force-push y el borrado de `main` y `dev`. No exige PR ni aprobaciones, así que mantiene el push directo y elimina el riesgo más grave.

### A-26 · SonarCloud: ARIA en el gráfico y la tabla 🟡

Primer análisis de [SonarCloud](https://sonarcloud.io/project/overview?id=LSJ-tech_crecer_con_numeros) (2026-11-20, commit `2a9634b`): Quality Gate en verde, 0 bugs, 0 duplicación, 1 vulnerabilidad (A-11) y 65 *code smells*.

- **Ruido esperado del andamiaje (no hay que hacer nada):**
  - 49 avisos de `TODO` (`S1135`): son las tareas de cada uno y desaparecen al implementarlas.
  - 12 imports sin usar en `main.js` y `uiController.js` (`S1128`): se usan cuando Camilo implemente esas funciones.
  - No borrar `TODO` ni imports solo para bajar la cifra.
- **Evidencia (lo que sí hay que decidir), todo en `index.html`, archivo de Camilo:**
  - Línea 172, `<canvas … role="img" aria-label="…">`: `S6819` (pide `<img>` o `<svg>`) y `S6843` (rol no interactivo en un elemento interactivo).
  - Línea 194, `<div class="tabla__scroll" role="region" … tabindex="0">`: `S6819` (pide `<section>`) y `S6845` (`tabindex` en un elemento no interactivo).
- **Ojo:** el código actual sigue patrones accesibles reconocidos. La documentación de Chart.js recomienda `role="img"` con `aria-label` en el `canvas`, y una tabla con scroll horizontal necesita `tabindex="0"` para poder desplazarse con el teclado (WCAG 2.1.1). El arreglo no puede empeorar la accesibilidad solo para dejar contento a SonarCloud.
- **Solución propuesta:**
  - **Gráfico:** usar la otra forma que documenta Chart.js: quitar `role` y `aria-label` del `canvas` y poner dentro un texto alternativo, por ejemplo `<canvas id="grafico-saldos"><p>Gráfico de líneas del saldo mes a mes, sin aportes y con aportes. Los mismos valores están en la Tabla de valores.</p></canvas>`. El `figcaption` y la tabla ya entregan los datos.
  - **Tabla:** cambiar el `div` con `role="region"` por `<section class="tabla__scroll" aria-labelledby="tabla-titulo" tabindex="0">`, lo que cierra `S6819`. El `tabindex="0"` se mantiene. Si SonarCloud sigue marcando `S6845`, Logan lo marca como *Accepted* en SonarCloud con la razón «contenedor con scroll: necesita foco de teclado (WCAG 2.1.1)». Es la única excepción justificada.
- **Hecho (2026-12-01, Camilo):** las dos soluciones propuestas, tal cual.
  - El `canvas` ya no tiene `role` ni `aria-label` y lleva dentro un texto alternativo que remite a la tabla.
  - El contenedor de la tabla es un `<section>` con `aria-labelledby` y `tabindex="0"`.
  - SonarLint en VS Code ya no marca `S6819` ni `S6843`; solo queda `S6845` (el `tabindex`), como se esperaba.
- **Falta (Logan):** marcar `S6845` como *Accepted* en SonarCloud con la razón de arriba. Camilo avisa al grupo antes, como pide AGENTS.md §5.

### A-27 · Presentación de la Etapa 3 🔴 · 🟨 Parcial

- **Evidencia:** el enunciado de la Evaluación Sumativa 3 (40 %) pide 11 diapositivas en un orden fijo, con fuentes enlazadas en las diapositivas 5, 6 y 10. Luego se graba un video de 8 a 15 minutos en el que aparecen los 4. `docs/Presentacion_Crecer_con_numeros.pptx` (Etapa 2) no cubría esa estructura:
  - La portada no tenía la sección y mostraba la asignatura solo como «MVFM01».
  - Faltaban el objetivo general y las preguntas, la consecuencia del problema, las respuestas a P1–P5 con sus fuentes y el mapa de impacto TFL.
  - La diapositiva 7 mostraba la imagen de una app que no es la nuestra.
- **Avance (2026-11-23):** se creó `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx`. La de la Etapa 2 queda intacta.
  - Mantiene el mismo diseño y tiene las 11 diapositivas en el orden del enunciado.
  - Cada diapositiva tiene notas del orador con quién presenta y qué dice.
  - Las cifras salen de los casos verificados (§6).
  - El mapa TFL usa la malla oficial de Ingeniería en Informática de INACAP (matrícula 2027), donde Funciones y Matrices está en el semestre 2.
  - La bibliografía, en APA 7, trae las 7 referencias del README y la malla de INACAP.
- **Avance (2026-12-04, Logan):** se reemplazó `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx` por la versión actualizada. Se revisó contra el enunciado y la rúbrica de la Evaluación Sumativa 3 (11 diapositivas en orden, 7 elementos de identificación en la portada, enlaces activos en las diapositivas 5, 6 y 10 y en la bibliografía):
  - **Diapositiva 3:** se agregó la descripción breve del proyecto junto al objetivo y las 5 preguntas.
  - **Diapositiva 4:** la Gantt tiene la columna «Avance / evidencia» con el entregable de cada tarea.
  - **Diapositiva 7:** ya trae la captura real de la app con el caso D ($9.411.123 con aportes, $7.000.000 aportado, $2.411.123 de interés).
  - **Diapositiva 9:** los títulos de la conclusión siguen los términos de la rúbrica (conclusiones, aprendizajes, reflexiones, dificultades y mejoras).
  - **Notas de la diapositiva 6:** la frase de los $6.000.000 es la correcta (aportes $6.000.000; con el capital inicial, lo aportado es $7.000.000 y el interés $2.411.123,47).
- **Hecho (2026-12-04, Logan):** se borraron las marcas «[Antes de grabar: confirmar con el grupo…]» de las notas de las diapositivas 4 y 10, porque el equipo aprobó la Gantt, el mapa TFL y el reparto. La pregunta P2 se deja como en las Tablas 1 y 2 (5, 10 y 20 años); los 15 años de las tarjetas de la diapositiva 5 son el punto intermedio de la respuesta de la Tabla 2 (tramos de 5 años), y las notas ahora lo dicen.
- **Falta:**
  - **Diapositiva 7:** la captura no muestra el gráfico ni la tabla, y el paso 4 de «Cómo se usa» habla de la tabla mes a mes. En el video, mostrar la app en vivo con el caso D, incluyendo el gráfico y la tabla.
  - **Diapositiva 4:** confirmar las semanas 6 a 8, los responsables y la marca clase/autónomo de cada tarea. Las semanas 1 a 5 vienen de la bitácora (Tabla 3).
  - **Diapositiva 10:** revisar las asignaturas elegidas y las ideas de cada flecha.
  - **Notas:** confirmar el reparto. Logan presenta las diapositivas 1, 2, 3 y 11; Maximiliano, la 4 y la 10; Gianni, la 5, la 6 y la 8; Camilo, la 7; y los 4, la 9.
  - **Portada:** la sección quedó como «MVFM01». Si AAI muestra un sufijo, hay que corregirla.
- **Nota:** la referencia de la malla de INACAP está solo en la presentación. README §9 y `content.js` no la llevan, porque no forma parte del producto.

### A-28 · Revisión del frontend: mejoras de uso y accesibilidad 🟡 · ✅ Resuelto · 2026-12-04

- **Evidencia:** revisión con Chromium (1440 px, 390 px y modo oscuro), sin errores de consola ni desborde horizontal. Se encontró:
  - **Tabla anual:** el área con scroll medía 448 px (`max-height: 28rem`) y el contenido 513 px, así que las filas «Año 9» y «Año 10» (la del resultado final) quedaban ocultas bajo el scroll.
  - **Campos de capital y aporte:** `<input type="number">` muestra `1000000` sin puntos de miles; es difícil de leer y fácil de equivocarse en un cero.
  - **Zonas táctiles:** la zona de toque de cada slider medía 8 px de alto y los «¿Qué significa?» 22 px (el mínimo recomendado es 24 px, y 44 px en móvil).
  - **Gráfico:** las marcas del eje Y mostraban el monto completo («$10.000.000») y chocaban con la leyenda.
  - **Cabecera:** faltaban favicon, `theme-color` y metadatos Open Graph; el CSS y `main.js` no llevaban versión (caché de GitHub Pages, `max-age=600`).
  - **Tabla:** el selector de vista listaba «Mensual» antes de «Resumen anual», que es la vista predeterminada.
- **Solución (2026-12-04, Logan con Claude Sonnet 5.5, en archivos de Camilo; a él se le avisa):**
  - `styles.css`: `max-height` de la tabla a `34rem` (los 10 años del ejemplo caben enteros; plazos mayores hacen scroll); slider de 44 px de alto con pista visible de 8 px (WebKit y Firefox); `summary` con `min-height: 2.75rem`; estilo del monto formateado.
  - `index.html`: `<output class="control__formato" data-formato="P|M" aria-hidden="true">` bajo los campos de capital y aporte; radios con «Resumen anual» primero; `favicon.svg` (nuevo), `theme-color`, `og:*` y `?v=1.1` en `styles.css` y `main.js`.
  - `uiController.js`: `actualizarFormato()` muestra «$1.000.000» en vivo mientras se escribe; nueva `formatearCLPCompacto()` («$10 M», «$500 mil») para el eje del gráfico.
  - `chartManager.js` / `main.js`: `crearGrafico` recibe un 4.º parámetro opcional `formatearEje` y la leyenda gana aire sobre el eje.
  - Los campos siguen siendo `type="number"`: el contrato DOM (§4.5) y el motor no cambian. `npm test`: 32 casos OK.
- **Se probó y se descartó:** dejar el panel «Parámetros» fijo (`position: sticky`). Con la grilla actual se monta sobre «Dos modelos» y la tabla al hacer scroll (medido: queda a 16 px del borde hasta el final de la página), tal como advierte el comentario de `styles.css`. Seguir sin sticky.
- **Mejoras opcionales (hechas 2026-12-04, Logan con Claude Sonnet 5.5):**
  - **Botón «Modo oscuro»** en la portada (`#btn-tema`, `aria-pressed`, zona táctil de 44 px): alterna claro/oscuro, guarda la elección en `localStorage` y, sin elección, sigue el tema del sistema. Un script mínimo en `<head>` aplica el tema guardado antes de pintar (sin parpadeo). `styles.css` repite los tokens oscuros bajo `:root[data-tema="oscuro"]`, con un comentario que avisa que hay que cambiar ambos bloques a la vez; `chartManager` vuelve a leer los colores cuando cambia `data-tema`. Texto del botón en `content.js` (`sitio.tema`).
  - **«Interés generado» en verde** (`--color-con-aportes-texto`, contraste suficiente en claro y oscuro).
  - `?v=1.2` en CSS y `main.js`.
  - Probado en Chromium: claro y oscuro, clic en ambos sentidos, persistencia al recargar, sin errores de consola, sin desborde a 390 px; `npm test`: 32 OK.
- **Nota para el equipo:** el `?v=…` solo fuerza la descarga del CSS y de `main.js`; los demás módulos de `js/` siguen cacheados 10 minutos. Si se cambia el CSS o un módulo, hay que subir el número.

## 5. Tareas por integrante (en orden de prioridad)

Cada integrante trabaja su lista **de arriba hacia abajo**. Cuando termina una tarea, la marca en el **mismo commit** en que la entrega: cambia `- [ ]` por `- [x]` y agrega al final `✅ AAAA-MM-DD`. GitHub muestra esas casillas como ✔. Si la tarea cierra un hallazgo, también se actualiza su estado en §3.

| Prioridad | Significado |
|---|---|
| **P1** | Hacer primero: bloquea a otra persona o vence pronto |
| **P2** | Hacer cuando estén listas tus P1 |
| **P3** | Cierre: hacer cuando estén listas tus P1 y P2 |

**Dependencias entre personas:**
- Max acepta la invitación y Gianni sube la entrega 1 del motor, lo que desbloquea a Max y a Camilo.
- Camilo implementa `renderizarContenido()` y Logan `obtenerTexto()`, y con eso aparecen los textos en la página.
- Todo se integra en `dev` y luego se entrega `v1.0.0` en `main`.

### Gianni Antonietti · motor matemático (ámbito `math`)

Su trabajo desbloquea a todos: conviene que suba la **entrega 1 lo antes posible**. Reglas del motor: funciones puras, sin DOM, **sin redondear** y tasas en decimal.

- [x] **P1** · Clonar el repo (o hacer `git pull`) y trabajar en `dev` (CONTRIBUTING §1). ✅ 2026-12-01
- [x] **P1** · **Entrega 1, sin aportes** (A-23). ✅ 2026-12-01
  - `tasaMensual`, `mesesTotales` y `saldoSinAportes`.
  - `montoFinalSinAportes`, reutilizando `saldoSinAportes(P, r, 12 * t)`.
  - Pasan a OK los casos A1–A4, D1 y E1–E5.
- [x] **P1** · **Entrega 2, logaritmos** (A-23). ✅ 2026-12-01
  - `tiempoDuplicacion` con `Math.log1p(r / 12)`. Con r = 0 debe dar `Infinity`, nunca `NaN`.
  - `regla72`.
  - `tasaParaDuplicar`, que lanza `RangeError` si t ≤ 0.
  - Pasan a OK los casos B1–B5 y C1–C3.
- [x] **P2** · **Entrega 3, con aportes** (A-23). ✅ 2026-12-01
  - `siguienteSaldo` y `serieSaldos`.
  - `valorFuturoAportes`, **con el caso i = 0 → M·n**. Sin ese caso la fórmula da `NaN`.
  - `montoFinalConAportes`.
  - Pasan a OK los casos D2–D4.
- [x] **P2** · **Entrega 4, API** (A-23). ✅ 2026-12-01
  - `validarParametros`: `Number.isFinite`, rangos de `LIMITES`, `Number.isInteger(t)`, y mensajes que nombren el parámetro.
  - `simular` y `resumenAnual`.
  - Pasan a OK los casos D5, D6 y el grupo X.
- [ ] **P2** · Acordar con Maximiliano el comportamiento en los casos borde (A-07, A-08).
- [x] **P3** · Preparar los datos y la explicación para el **video de la semana 5** (bitácora de la Etapa 2). ✅ 2026-12-01; grabación y verificación grupal pendientes:
  - Usar los números reales del producto.
  - Decir correctamente la frase de los $6.000.000 (A-05).
  - Usar la presentación corregida (A-04). El archivo `docs/Presentacion_Crecer_con_numeros.pptx` se retiró el 2026-12-04; ahora es `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx`.

### Maximiliano Montoya · validación y QA (ámbito `qa`)

- [x] **P1** · **Aceptar la invitación al repositorio** (A-01). Sin esto no puede hacer push. Vence a los 7 días de enviada (2026-11-16). ✅ 2026-12-01
- [x] **P1** · Clonar el repo (o hacer `git pull`) y trabajar en `dev` (CONTRIBUTING §1). ✅ 2026-12-01
- [x] **P1** · Implementar `dentroDeTolerancia` (aceptando `Infinity === Infinity`, A-07), `ejecutarCaso`, `ejecutarTodos` e `imprimirReporte`. ✅ 2026-12-01
- [x] **P1** · Hacer que `tests/run.js` salga con código 1 ante un error real (A-06). ✅ 2026-12-01
- [x] **P2** · Agregar los casos X1–X7 en `tests/validationCases.js`, relanzando lo que no sea `RangeError` (A-08). ✅ 2026-12-01 (9 casos: X3 y X5 quedaron en dos cada uno)
- [x] **P2** · Implementar `renderizarReporte` y los estilos de `tests/test.html` por estado. ✅ 2026-12-01
- [x] **P3** · Con Camilo, verificar ambas curvas en GeoGebra (caso D). ✅ 2026-12-01 (verificación numérica de los comandos que muestra la app con el motor real; la prueba pegando los comandos en GeoGebra la hizo Camilo)

### Camilo Sepúlveda · interfaz, gráfico e integración (ámbitos `ui` y `chart`)

Puede empezar **ya** con HTML y CSS. Conecta `simular()` cuando el motor esté en `dev`.

- [x] **P1** · Clonar el repo (o hacer `git pull`) y trabajar en `dev` (CONTRIBUTING §1). ✅ 2026-11-30
- [x] **P1** · Pegar en `index.html:16` la línea con el `integrity` de Chart.js que está en A-11. Ya está verificada, son 2 minutos y cierra la única vulnerabilidad de SonarCloud. ✅ 2026-11-30
- [x] **P1** · `styles.css`: tokens, layout, componentes, utilidades y responsive. ✅ 2026-11-30
- [x] **P1** · `uiController.js`: ✅ 2026-11-30
  - `renderizarContenido` (desbloquea los textos de Logan) y `mostrarError`. ✅ 2026-11-30 (y `main.js` ya llama a `renderizarContenido` al cargar)
  - Los formateadores (A-14). ✅ 2026-11-30
  - `inicializarUI`, `leerParametros` y `establecerParametros`. ✅ 2026-11-30
- [x] **P2** · `main.js`: `iniciar`, `recalcular`, `renderizarFilas` y `alCambiarModoTabla` (cuando `simular()` esté en `dev`). ✅ 2026-12-01
  - Avance (2026-11-30): `iniciar` (pasos 1, 3 y 4), el paso 1 de `recalcular` (simular y avisar errores) y `alCambiarModoTabla`. Falta el gráfico en `iniciar`, el renderizado en `recalcular` y `renderizarFilas`.
  - Avance (2026-12-01): `recalcular` ya hace el paso 5 (comandos de GeoGebra). Faltan los pasos 2 a 4 (resumen, gráfico y tabla).
  - Hecho (2026-12-01): `recalcular` hace los 5 pasos, `iniciar` crea el gráfico y, si Chart.js no carga, la app sigue sin gráfico con un aviso fijo.
- [x] **P2** · `chartManager.js`: `crearGrafico` y `actualizarGrafico`, con colores que respondan al tema (A-17). ✅ 2026-12-01
- [x] **P2** · `renderizarTabla` y `renderizarResumen`, con la vista anual por defecto (A-15). ✅ 2026-12-01
- [x] **P2** · Accesibilidad: anuncio con `aria-live` acotado (A-10), `aria-valuetext` en los sliders (A-16), y el `canvas` y la tabla según SonarCloud (A-26). ✅ 2026-12-01 (de A-26 solo falta que Logan acepte `S6845` en SonarCloud)
  - Avance (2026-11-30): `aria-valuetext` en los sliders (A-16). Faltan A-10 y A-26.
- [x] **P3** · `generarComandosGeoGebra` y verificación de curvas con Maximiliano. ✅ 2026-12-01 (Maximiliano verificó las curvas con el motor real: 15/15)
  - Avance (2026-12-01): `generarComandosGeoGebra` y `renderizarComandosGeoGebra` implementados, y `main.js` los llama después de cada simulación. Falta la verificación con Maximiliano, que se puede hacer apenas `simular()` esté en `dev`:
    - Abrir la app con el caso D, desplegar «Verificar en GeoGebra» y pegar las 4 líneas en <https://www.geogebra.org/graphing>, una por una.
    - Los puntos de la primera lista deben caer sobre f(x).
    - En la segunda lista, el punto del mes k debe coincidir con `L(k + 1)`, porque L(1) es el mes 0. Ej.: `L(121)` = 9.411.123,47 (D4).
- [x] **P3** · Etiquetar «(sin aportes)» las tarjetas de duplicación y tasa (A-09, con Logan). ✅ 2026-12-01 (como etiqueta de color en cada tarjeta)

### Logan Silva · documentación y contenidos (ámbitos `docs` y `content`)

- [x] **P1** · Crear `dev` como rama de trabajo y configurar el CI (A-02, A-12). ✅ 2026-11-20
- [ ] **P1** · Trabajar en `dev` con `git pull --rebase` antes de cada push (CONTRIBUTING §2).
- [x] **P1** · Confirmar que Maximiliano aceptó la invitación y reenviarla si venció (A-01). ✅ 2026-12-04 (Maximiliano ya tiene commits en `dev`)
- [x] **P1** · Implementar `obtenerTexto()` en `content.js` (A-22). ✅ 2026-11-20
- [ ] **P1** · Avisar al equipo de la frase correcta de los $6.000.000 para el video y la defensa (A-05).
- [x] **P2** · Alinear la presentación y las Tablas de las Etapas 1 y 2 con el producto (A-04, A-05, A-25). ✅ 2026-11-20
- [x] **P2** · Completar los textos de `content.js` (A-22): ✅ 2026-11-20
  - Contexto, ayudas de parámetros y notas de las tarjetas (A-09).
  - Modelos, supuestos y referencias.
- [x] **P2** · Corregir las citas APA en el README y en la Etapa 2 (A-18). ✅ 2026-11-20
- [x] **P3** · Borrar las ramas `chore/*` ya integradas (A-20). ✅ 2026-11-20
- [ ] **P3** · Acordar la licencia con el grupo y agregar `LICENSE` (A-20). Los archivos de `docs/` ya se renombraron.
- [x] **P3** · Activar GitHub Pages y poner el enlace en el README (A-13). ✅ 2026-11-20
- [x] **P3** · Confirmar la institución en el README (A-19): INACAP. ✅ 2026-11-20
- [x] **P1** · Presentación de la Etapa 3 con las 11 diapositivas del enunciado y notas del orador (A-27). ✅ 2026-11-23

### Los 4

- [ ] **P1** · Leer `AUDITORIA.md` y `AGENTS.md`, o pedirle a su asistente de IA que los lea antes de trabajar.
- [x] **P2** · Etapa 3 (A-27): confirmar en `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx` la carta Gantt (diapositiva 4), el mapa TFL (diapositiva 10) y el reparto de las notas del orador. ✅ 2026-12-04 (aprobado por el equipo, según Logan)
- [ ] **P3** · Etapa 3 (A-27): grabar el video de 8 a 15 minutos en el que aparecen los 4. La captura real de la app en la diapositiva 7 ya está pegada y las notas de las diapositivas 4, 5 y 10 quedaron limpias (2026-12-04).
- [x] **P3** · Prueba cruzada final: cada uno ejecuta y explica el producto completo. ✅ 2026-12-04 (confirmada por Logan)
- [x] **P3** · Pasar `dev` a `main`, etiqueta `v1.0.0` y publicación en GitHub Pages (CONTRIBUTING §6). ✅ 2026-12-04 (merge `0aeeee7`, CI en verde y sitio publicado con la app completa)
- [ ] Opcional · Usar el correo privado de GitHub en los commits (A-21).

## 6. Verificación matemática

Valores recalculados en Node 22 con las fórmulas del README §3. Todos los casos de la Etapa 2 coinciden dentro de la tolerancia («media unidad del último dígito informado»).

| Caso | Valor exacto | Esperado (Etapa 2) | Resultado |
|---|---|---|:---:|
| A1 · A(5) | 1.283.358,68 | 1.283.359 | ✔ |
| A2 · A(10) | 1.647.009,4977 | 1.647.009,50 | ✔ |
| A3 · A(15) | 2.113.703,93 | 2.113.704 | ✔ |
| A4 · A(20) | 2.712.640,29 | 2.712.640 | ✔ |
| B1 · t(3 %) | 23,134 años | 23,1 | ✔ |
| B2 · t(5 %) | 13,892 años | 13,9 | ✔ |
| B3 · Regla del 72 (5 %) | 14,4 años | 14,4 | ✔ |
| B4 · t(8 %) | 8,693 años | 8,7 | ✔ |
| B5 · t(10 %) | 6,960 años | 7,0 | ✔ (margen 0,01) |
| C1 · r para duplicar en 5 años | 0,139433 | 0,139 | ✔ (margen 0,00007) |
| C2 · i para duplicar en 5 años | 0,011619 | 0,0116 | ✔ |
| C3 · r para duplicar en 10 años | 0,069515 | 0,0695 | ✔ |
| D2 · S | 7.764.113,972 | 7.764.113,97 | ✔ |
| D3/D4 · total (cerrada = recurrencia) | 9.411.123,470 | 9.411.123,47 | ✔ |
| D6 · interés generado | 2.411.123,470 | 2.411.123,47 | ✔ |
| E1–E5 · C(1), C(2), C(3), C(6), C(12) | 1.004.166,67 · 1.008.350,69 · 1.012.552,16 · 1.025.261,87 · 1.051.161,90 | 1.004.167 · 1.008.351 · 1.012.552 · 1.025.262 · 1.051.162 | ✔ |

Otros datos de la Etapa 2 también verificados: los incrementos entre intervalos de 5 años (363.651 · 466.694 · 598.936) y la relación «más de tres veces» entre 23,1 y 7,0 años.

> C1 y B5 pasan con poco margen, pero de forma coherente con la regla de tolerancia. Si se quiere más rigor, se puede agregar un caso con más decimales (ej.: C1 → 0,1394 ± 0,00005).

## 7. Lo que está bien

- **Arquitectura:**
  - Solo `main.js` importa los demás módulos.
  - El motor no depende del navegador, así que se prueba igual en Node.
  - Solo la UI formatea y redondea.
  - Los textos llegan por `data-content` sin editar el HTML.
- **Contratos consistentes** (verificado con un script):
  - Cada `data-output` existe en `ResumenSimulacion`.
  - Los `min/max/step` del HTML coinciden con `LIMITES`, incluida la tasa ×100.
  - Todo lo que importa `main.js` existe.
- **Seguridad:** la regla de usar solo `textContent` (nunca `innerHTML`) evita XSS. Sin dependencias npm.
- **Accesibilidad base:** *skip link*, `noscript`, `caption` y `scope` en la tabla, `role="alert"` para errores, y `aria-describedby` en los controles.
- **Repositorio:** `.gitattributes` normaliza a LF y marca los binarios, `.editorconfig`, sin BOM ni CRLF, y una plantilla de PR.

## 8. Registro de cambios

| Fecha | Quién | Qué cambió | Ref. |
|---|---|---|---|
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | Auditoría inicial (A-01 a A-23). Se crea `dev` (rama por defecto), `CODEOWNERS` en pares, CI con `npm test`, instrucciones para asistentes de IA (`AGENTS.md`) y `AUDITORIA.md`. Se cierran A-02, A-03 y A-12; A-19 queda parcial. | PR #2 |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | El equipo decide trabajar con push directo a `dev`, sin protección de ramas (A-24, riesgo aceptado). CONTRIBUTING, README, `AGENTS.md` y esta auditoría pasan al nuevo flujo (`git pull --rebase`, nunca `--force`). Se quita el revisor temporal del motor. | push a `dev` |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | Nadie aprueba ni revisa los cambios de otro: se elimina `.github/CODEOWNERS` (A-03 descartado), junto con la tabla «Quién revisa» y las tareas de revisión. Los cambios a `contracts.js` solo requieren avisar al grupo antes. | push a `dev` |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | Documentos de `docs/` alineados entre sí y con el producto. Presentación rehecha en contenido con el mismo diseño: gráficos con los casos A y D, cronograma de la bitácora, notación y fórmulas de la Etapa 2 y las 7 referencias (A-04). Etapa 2: frase de los $6.000.000 (A-05), citas 2022a/b (A-18) y cursiva válida (A-25). Etapa 1: la propuesta nombra las dos curvas y la tasa para duplicar. README cita en el texto a Levin, Lippman (2022a) y Olivier (2022b). Archivos renombrados sin « (1)» (A-20 parcial). | push a `dev` |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | GitHub Pages activado desde `main` / `(root)`: <https://lsj-tech.github.io/crecer_con_numeros/> (A-13 resuelto). Enlace en el README (encabezado y §6); A-19 queda solo con la institución. | push a `dev` |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | `content.js` completo: `obtenerTexto()` implementado y los 14 textos y 6 listas llenos desde el README y la Etapa 2, incluidas las notas «Escenario sin aportes» de las tarjetas de duplicación y de tasa. Verificado en Node: todas las claves del HTML tienen texto, y las referencias y los supuestos son idénticos al README. A-22 resuelto; A-09 parcial (falta la parte de Camilo). Institución confirmada: INACAP, en el README y en el pie (A-19 resuelto). | push a `dev` |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | Se borran las ramas remotas `chore/scaffolding` y `chore/auditoria-gobernanza`, ya integradas en `dev` (comprobado antes de borrar). Solo quedan `dev` y `main`. A-20 queda solo con `LICENSE`. | push a `dev` |
| 2026-11-20 | Logan Silva + Claude (Opus 5.5) | Primer análisis de SonarCloud: Quality Gate en verde, 1 vulnerabilidad y 65 *code smells* (61 son `TODO` e imports del andamiaje). A-11 queda con el hash SRI de Chart.js verificado contra npm y jsDelivr, y es tarea P1 de Camilo. Se agrega A-26 (ARIA del `canvas` y de la tabla). SonarCloud se suma al README §6 y a la revisión posterior al push de `AGENTS.md`. | push a `dev` |
| 2026-11-23 | Logan Silva + Claude (Opus 5.5) | Se agrega `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx`: 11 diapositivas en el orden del enunciado de la Etapa 3, notas del orador por integrante, cifras verificadas (§6), mapa TFL sobre la malla oficial de INACAP y 8 referencias APA 7. Se abre A-27 (🔴, parcial) con lo que falta confirmar y la captura real de la app. La presentación de la Etapa 2 queda igual. | push a `dev` |
| 2026-11-30 | Camilo Sepúlveda + Claude (Opus 5.5) | `index.html` carga Chart.js con `integrity` (SHA-384 recalculado y coincidente), lo que cierra A-11, la única vulnerabilidad de SonarCloud. `uiController.js`: `renderizarContenido` y `mostrarError` implementados. `main.js`: `iniciar()` ya muestra los textos de `content.js`; los pasos 2 a 4 siguen pendientes. Comprobado en Edge: Chart.js carga, los 50 textos y las 6 listas se ven, y no queda ningún `data-content` vacío. A-09 sigue parcial: falta solo el título «(sin aportes)». | push a `dev` |
| 2026-11-30 | Camilo Sepúlveda + Claude (Opus 5.5) | **Diseño:** `styles.css` completo con tokens claro/oscuro, layout en dos columnas en escritorio (parámetros fijos a la izquierda) y una columna en el celular, tarjetas y modelos con el color de su escenario (azul sin aportes, naranjo con aportes) y supuestos destacados. **Controles:** sliders e inputs sincronizados, límites desde `LIMITES`, valores fuera de rango corregidos, botón restablecer, vista de tabla y `aria-valuetext`. **Formateadores:** CLP, % y años (A-14 resuelto). `main.js` conecta los controles y llama a `simular()`; mientras el motor no exista, se muestra el aviso «no implementado» (A-23). Comprobado: 13/13 formatos en Node, y en Edge los controles, 0 errores de consola y 0 desbordes a 390 px. A-16 parcial. | push a `dev` |
| 2026-12-01 | Camilo Sepúlveda + Claude (Opus 5.5) | **Rediseño «fintech»**, decidido por Camilo: portada con degradado azul → verde, tarjetas blancas con sombra, monto final destacado en verde, íconos SVG en las tarjetas y sliders propios con relleno de color (`--progreso`, desde `uiController`). Verde = con aportes; azul = sin aportes. **Menos texto a la vista:** contexto y referencias plegables, notas de las tarjetas en «¿Qué significa?», explicaciones de los modelos en «Ver explicación» y ayudas de los parámetros visibles al usar el control (siguen en `aria-describedby`). **Fuente Inter** incluida en `css/fonts/` (woff2 de `@fontsource-variable/inter@5.2.8`, licencia OFL en `LICENSE-Inter.txt`): no usa Google Fonts porque su CSS no admite SRI y SonarCloud lo marcaría como en A-11. No hay dependencias nuevas de npm ni de CDN. A-09 resuelto con etiquetas «Sin aportes» / «Con aportes». El panel de parámetros deja de ser `sticky`: en la grilla no se detenía al final de su área y se montaba sobre la tabla y los supuestos al hacer scroll (lo reportó Camilo). README §4 y §5 actualizados (carpeta `css/fonts/`); hay que avisarle a Logan. Comprobado en Edge (claro, oscuro y 390 px): controles OK, 0 errores de consola, 0 desbordes y 0 textos vacíos. | push a `dev` |
| 2026-12-01 | Maximiliano Montoya + Claude (Opus 5.5) | **Validador:** `validator.js` implementa `dentroDeTolerancia` (dos valores iguales pasan, también `Infinity`; `NaN` nunca), `ejecutarCaso` (PENDIENTE, ERROR, OK o FALLA; nunca lanza), `ejecutarTodos` e `imprimirReporte` (una tabla por grupo, detalle de cada ERROR, funciones pendientes y la línea de totales). Nueva función `resumirReporte` para la línea de totales. `tests/run.js` sale con 1 si el validador se cae (A-06 y A-07 resueltos). Comprobado: `npm test` → 23 PENDIENTE y código 0 con el motor actual; con un motor de prueba fuera del repo, los 23 casos en OK y 20/20 comprobaciones de estados (FALLA, ERROR por excepción, `NaN`, `undefined` y texto, PENDIENTE e `Infinity`); con el validador roto a propósito, código 1. `tests/test.html` sigue mostrando «Validador pendiente» hasta implementar `renderizarReporte` (P2). | push a `dev` |
| 2026-12-01 | Maximiliano Montoya + Claude (Opus 5.5) | **Casos borde (grupo X)** en `tests/validationCases.js`: X1 (recurrencia con M = 0 = C(k), k = 0..120, tolerancia 1e-6), X2 (tasa 0 % → S = M·n), X3a y X3b (`tiempoDuplicacion(0)` y `regla72(0)` → `Infinity`), X4 (13 filas con t = 1), X5a y X5b (`RangeError` con t = 0 y con P < 0, A-08 resuelto), X6 (11 filas anuales con t = 10) y X7 (tiempo exacto < Regla del 72 con r = 5 %). Las condiciones de sí/no devuelven 1 o 0, y se agregaron las unidades `cantidad` y `condición` al tipo del caso. Comprobado: `npm test` → 32 PENDIENTE y código 0 con el motor actual; con un motor de prueba completo fuera del repo, 32/32 en OK (diferencia real de X1: 9,3e-10) y 12/12 errores típicos detectados (falta el caso i = 0, mes 0 ausente, sin validar t = 0, Regla del 72 mal calculada, entre otros). | push a `dev` |
| 2026-12-01 | Maximiliano Montoya + Claude (Opus 5.5) | **Reporte en el navegador:** `renderizarReporte` dibuja una tabla con un bloque por grupo (A–E, X), columnas ID, descripción, esperado, obtenido, diferencia (sin redondear), estado y detalle, solo con `textContent`. `tests/test.html` tiene colores por estado (claro y oscuro), una leyenda, el resumen con el color del peor resultado y el aviso si la validación no se puede ejecutar; el estado siempre va escrito, no solo con color. Comprobado en Edge: con el motor actual, 32 filas PENDIENTE; con un motor de prueba fuera del repo con 3 errores a propósito, 29 OK · 1 FALLA (B3) · 1 ERROR (X2) · 1 PENDIENTE (X6), igual que en `npm test`; a 390 px la página no se desplaza a lo ancho (solo la tabla, dentro de su caja). Casilla de Maximiliano marcada en la Hoja de ruta del README (§8); hay que avisarle a Logan. | push a `dev` |
| 2026-12-01 | Camilo Sepúlveda + Claude (Opus 5.5) | **GeoGebra:** `chartManager.generarComandosGeoGebra` arma las 4 líneas: `f(x)` (sin aportes), `L = IterationList(…)` (con aportes, mes a mes) y una lista de puntos por curva con un punto por año, incluido siempre el último mes. Los números van con punto decimal, sin separador de miles y con los montos de los puntos redondeados a centavos. Las multiplicaciones llevan `*` explícito, a diferencia del ejemplo de `contracts.js`, que no cambia: así GeoGebra no lee `c (…)` como una función. Lanza `RangeError` si `cadaMeses` no es un entero ≥ 1, si la serie está vacía o si hay un valor no finito. `uiController.renderizarComandosGeoGebra` muestra una línea por comando con `textContent`. `main.js` hace el paso 5 de `recalcular`. Comprobado con una serie del caso D calculada aparte (no usa `mathEngine`): 20/20 comprobaciones en Node; en GeoGebra real (calculadora gráfica en Edge), las 4 líneas aceptadas, `Length(L)` = 121, `L(121)` = 9.411.123,47 (D4), `f(120)` = 1.647.009,50 (D1) y diferencia máxima entre los puntos y f o L menor a 0,005 (el redondeo a centavos). En la página, el bloque se ve bien y no desborda. Falta la verificación con Maximiliano cuando `simular()` esté en `dev`. | push a `dev` |
| 2026-12-01 | Gianni Antonietti + Copilot | **Motor matemático (A-23):** implementadas las 14 funciones de `js/mathEngine.js`, con validación de rangos, capitalización, recurrencia/valor futuro de aportes, casos de tasa 0 %, logaritmos de duplicación, `simular()` y `resumenAnual()`. README §8 registra los resultados y los datos correctos del Caso D para el video. Comprobado con Node.js 26.14.0: `npm test` → 32 OK · 0 FALLA · 0 PENDIENTE · 0 ERROR. | README §8 |
| 2026-12-01 | Maximiliano Montoya + Claude (Opus 5.5) | **Verificación de curvas (caso D):** con el motor real de Gianni, la app (Edge) muestra los 4 comandos de GeoGebra sin aviso de error. Un script en Node fuera del repo evaluó `f(x)` y `L = IterationList(…)` tal como los escribe la página, sin usar `mathEngine`: 15/15 comprobaciones OK. Las dos listas traen los meses 0, 12, …, 120; `Length(L)` = 121; cada punto cae sobre su curva (diferencia máxima 0,005 por el redondeo a centavos); `f(120)` = 1.647.009,50 (D1), `L(121)` = 9.411.123,47 (D4), `f(12)` y `f(60)` coinciden con E5 y A1; y `f` y `L` coinciden con `simular()` en los 121 meses (diferencia 9,3e-10). Es una verificación numérica: la prueba pegando los comandos en GeoGebra la hizo Camilo con los mismos valores. `npm test` con el motor real: 32/32 OK. A-01 resuelto (el push de Maximiliano a `dev` funcionó). Casilla «Camilo + Maximiliano» marcada en el README §8; hay que avisarle a Logan. | push a `dev` |
| 2026-12-01 | Camilo Sepúlveda + Claude (Opus 5.5) | **Interfaz completa con el motor real.** `uiController`: `renderizarResumen` (montos en CLP, años con 1 decimal, tasa anual con 2 y mensual con 3), `renderizarTabla` (`<th scope="row">` «Mes k» / «Año a» y 4 montos por fila) y `establecerModoTabla`. `chartManager`: `crearGrafico`, `actualizarGrafico` y `destruirGrafico`, con un solo eje Y en CLP, eje X en meses con marcas en años enteros, tooltip de los dos saldos con línea guía, leyenda y nombre de cada curva en el margen derecho si el gráfico mide 480 px o más (en el celular basta la leyenda y se oculta el título del eje Y). `main.js` hace los 5 pasos de `recalcular`, y si Chart.js no carga deja un aviso fijo. **Accesibilidad:** A-10 (anuncio acotado en `#anuncio-resultados`), A-15 (vista anual por defecto) y A-17 (colores según el tema) resueltos; A-26 hecho en el código, falta que Logan acepte `S6845` en SonarCloud. Colores oscuros de las series ajustados con el validador de paletas (`#3b82f6`, `#10b981`). Dos comentarios de `index.html` y `uiController.js` que Sonar leía como `TODO` o como código comentado se redactaron de nuevo; el `TODO` de los límites ya estaba cumplido. **Comprobado:** en Edge, 18/18 comprobaciones de interacción (caso D, M = 100.000 → $17.175.237 igual que en Node, anuncio a los 500 ms, 121 y 481 filas en mensual, 41 en anual, r = 0 → «No se duplica», restablecer, M = 0, tooltip del mes 60 igual a la tabla) y 0 mensajes en la consola; claro, oscuro, 390 px sin desborde, y curvas con M = 0 y con 20 % a 40 años sin nombres encimados. En la prueba, `requestAnimationFrame` del iframe se reemplazó por `setTimeout`, porque Edge sin ventana deja de generar cuadros. `npm test` 32/32 OK y GeoGebra 20/20. README §4.5 (selector `#anuncio-resultados`) y §8 actualizados; hay que avisarle a Logan. | push a `dev` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | Se reemplaza `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx` por la versión actualizada y se revisa contra el enunciado y la rúbrica de la Etapa 3. Cambios: descripción breve del proyecto en la diapositiva 3, columna «Avance / evidencia» en la Gantt (4), captura real de la app con el caso D (7) y títulos de conclusiones según la rúbrica (9). Se verifica que las notas de la diapositiva 6 traen la frase correcta de los $6.000.000 (A-05). A-27 sigue parcial: faltan borrar las marcas «[Antes de grabar…]» de las notas de las diapositivas 4 y 10, unificar los años de P2 en la diapositiva 5 y grabar el video. | `docs`, push a `dev` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | Se retira `docs/Presentacion_Crecer_con_numeros.pptx` (Etapa 2), desactualizada: imágenes ilustrativas en lugar de la app real y tarjetas sin resultados. Queda solo `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx`. Las menciones históricas en A-04 y en la tarea del video se anotaron con el cambio; README §8 y la estructura de carpetas apuntan a la presentación vigente. | `docs`, push a `dev` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | Se agrega `docs/ABPro_Etapa_3.pdf`: enunciado y rúbrica de la Evaluación Sumativa 3 (Etapa 3), contra los que se revisó la presentación (A-27). Se guarda sin espacios en el nombre, como el resto de `docs/`. | `docs`, push a `dev` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | **Entrega `v1.0.0`:** con el acuerdo de los 4, `dev` se fusionó en `main` (`git merge --no-ff`, commit `0aeeee7`) y se subió la etiqueta `v1.0.0`, siguiendo CONTRIBUTING §6. Antes, `npm test` dio 32/32 OK; después, el CI de `main` quedó en verde y GitHub Pages sirve el `styles.css` de 25.903 bytes y el motor (`mathEngine.js`). Se marca la tarea de los 4 «Pasar `dev` a `main`…» (§5). Siguen pendientes la prueba cruzada final, confirmar la Gantt y el mapa TFL, y grabar el video (A-27). | `release`, `docs` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | El equipo aprobó la carta Gantt (diapositiva 4), el mapa TFL (diapositiva 10) y el reparto de las notas del orador de la presentación de la Etapa 3, según Logan. Se marca ✅ la tarea de los 4 de §5 y A-27 queda con menos pendientes: borrar las marcas «[Antes de grabar…]» de las notas de las diapositivas 4 y 10, unificar los años de P2 en la diapositiva 5, la prueba cruzada final y grabar el video. | `docs` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | Según Logan, los 4 hicieron la prueba cruzada final (cada uno ejecutó y explicó el producto completo); se marca ✅ la tarea de §5 y la casilla del README §8. En A-27 solo quedan borrar las marcas «[Antes de grabar…]» de las notas de las diapositivas 4 y 10, unificar los años de P2 en la diapositiva 5 y grabar el video. | `docs` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | `docs/Presentacion_Etapa_3_Crecer_con_numeros.pptx`: se borran las marcas «[Antes de grabar…]» de las notas de las diapositivas 4 y 10 (Gantt y mapa TFL aprobados por el equipo). Las notas de la diapositiva 5 mencionan los $2.113.704 a 15 años como punto intermedio de P2, que se mantiene en 5, 10 y 20 años como en las Tablas 1 y 2. Se comprueba que el archivo abre en PowerPoint con sus 11 diapositivas. A-27 solo espera la grabación del video. | `docs` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | **Mejoras de frontend (A-28)** en archivos de Camilo, por pedido de Logan: tabla anual completa (`max-height` 34rem), monto con puntos de miles bajo los campos de capital y aporte, sliders y desplegables con zona táctil de 44 px, eje del gráfico abreviado («$10 M») con más aire bajo la leyenda, `favicon.svg`, `theme-color` y metadatos Open Graph, `?v=1.1` en CSS y `main.js`, y «Resumen anual» primero en el selector de vista. Se probó y se descartó un panel «Parámetros» fijo (se monta sobre las secciones de abajo). `npm test`: 32 OK; sin errores de consola a 1440 y 390 px ni en modo oscuro. | `ui`, `chart`, `docs` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | **Entrega `v1.1.0`:** por pedido de Logan, `dev` se fusiona en `main` (`git merge --no-ff`) con las mejoras de frontend de A-28 (commit `e7318cb`, CI en verde), y se sube la etiqueta `v1.1.0`. GitHub Pages las publica desde `main`. | `docs`, `repo` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | **Mejoras opcionales de A-28:** botón «Modo oscuro» en la portada (`#btn-tema`, tema guardado en `localStorage`, el gráfico cambia de colores) y «Interés generado» en verde; `sitio.tema` en `content.js`, README §4.5 y `?v=1.2`. Probado en Chromium; `npm test`: 32 OK. Sigue sin hacerse A-16 (exige tocar `contracts.js`, congelado). | `ui`, `chart`, `content`, `docs` |
| 2026-12-04 | Logan Silva + Claude (Sonnet 5.5) | **Entrega `v1.2.0`:** por pedido de Logan, `dev` se fusiona en `main` (`git merge --no-ff`) con el botón de modo oscuro y «Interés generado» en verde (commit `4082fe6`, CI en verde); se sube la etiqueta `v1.2.0`. | `docs`, `repo` |
