const { Router } = require('express');
const db = require('../data/db');
const requiereAuth = require('../middleware/auth');

const router = Router();
const DIAS_AVISO_VENCIMIENTO = 30;

/**
 * @openapi
 * /api/alertas:
 *   get:
 *     tags: [Inventario]
 *     summary: Productos con stock bajo o próximos a vencer
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Alertas agrupadas por tipo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 stockBajo:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Producto' }
 *                 porVencer:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Producto' }
 */
router.get('/', requiereAuth, (req, res) => {
  const limite = Date.now() + DIAS_AVISO_VENCIMIENTO * 86400000;
  res.json({
    stockBajo: db.productos.filter((p) => p.stock <= p.stockMinimo),
    porVencer: db.productos.filter((p) => p.vencimiento && new Date(p.vencimiento).getTime() <= limite),
  });
});

module.exports = router;
