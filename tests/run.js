/**
 * @file run.js — Ejecuta la validación desde la terminal:  npm test  (Node ≥ 18, sin dependencias).
 *
 * Responsable: Maximiliano Montoya — ámbito `qa` (push directo a `dev`)
 *
 * Código de salida: 0 si no hay FALLA ni ERROR; 1 en caso contrario
 * (los casos PENDIENTE no hacen fallar la ejecución mientras existan stubs).
 * Si el propio validador se cae, también sale con 1: así el CI no queda en verde
 * sin haber probado nada (AUDITORIA · A-06).
 */

import * as motor from '../js/mathEngine.js';
import { CASOS } from './validationCases.js';
import { ejecutarTodos, imprimirReporte } from '../js/validator.js';

try {
  const reporte = ejecutarTodos(CASOS, motor);
  imprimirReporte(reporte);
  process.exitCode = reporte.fallidos + reporte.errores > 0 ? 1 : 0;
} catch (error) {
  console.error('La validación no se pudo ejecutar:', error);
  process.exitCode = 1;
}
