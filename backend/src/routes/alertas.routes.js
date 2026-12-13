const { Router } = require('express');
const config = require('../config');
const productos = require('../repositorios/productos.repo');
const { requiereAuth } = require('../middleware/auth');

const router = Router();

/**
 * @openapi
 * /api/alertas:
 *   get:
 *     tags: [Inventario]
 *     summary: Productos con stock bajo o próximos a vencer
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: dias, schema: { type: integer, default: 30 }, description: Días de anticipación para el vencimiento }
 *     responses:
 *       200:
 *         description: Alertas agrupadas por tipo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 dias: { type: integer }
 *                 stockBajo: { type: array, items: { $ref: '#/components/schemas/Producto' } }
 *                 porVencer: { type: array, items: { $ref: '#/components/schemas/Producto' } }
 */
router.get('/', requiereAuth, (req, res) => {
  const dias = Number.parseInt(req.query.dias, 10);
  res.json(productos.alertas(Number.isInteger(dias) && dias > 0 && dias <= 365 ? dias : config.DIAS_AVISO_VENCIMIENTO));
});

module.exports = router;
