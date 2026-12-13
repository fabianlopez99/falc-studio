const { Router } = require('express');
const config = require('../config');
const reportes = require('../repositorios/reportes.repo');
const { requiereAuth } = require('../middleware/auth');

const router = Router();
router.use(requiereAuth);

/**
 * @openapi
 * /api/reportes/resumen:
 *   get:
 *     tags: [Reportes]
 *     summary: Indicadores del panel de control (inventario, alertas, citas y consumo)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Resumen del negocio
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Resumen' }
 */
router.get('/resumen', (req, res) => res.json(reportes.resumen(config.DIAS_AVISO_VENCIMIENTO)));

/**
 * @openapi
 * /api/reportes/inventario.csv:
 *   get:
 *     tags: [Reportes]
 *     summary: Descarga el inventario en CSV (se abre en Excel)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Archivo CSV
 *         content:
 *           text/csv: { schema: { type: string } }
 */
router.get('/inventario.csv', (req, res) => {
  const fecha = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="inventario-falc-${fecha}.csv"`);
  res.send(reportes.inventarioCsv());
});

module.exports = router;
