const { Router } = require('express');
const db = require('../data/db');
const requiereAuth = require('../middleware/auth');

const router = Router();
router.use(requiereAuth); // Todo el inventario es privado

function validarProducto(body) {
  const errores = [];
  if (!body.nombre || !String(body.nombre).trim()) errores.push('El nombre es obligatorio');
  if (!body.categoria || !String(body.categoria).trim()) errores.push('La categoría es obligatoria');
  if (!Number.isInteger(Number(body.stock)) || Number(body.stock) < 0) errores.push('El stock debe ser un entero mayor o igual a 0');
  if (!Number.isInteger(Number(body.stockMinimo)) || Number(body.stockMinimo) < 0) errores.push('El stock mínimo debe ser un entero mayor o igual a 0');
  return errores;
}

const normalizar = (b) => ({
  nombre: String(b.nombre).trim(),
  categoria: String(b.categoria).trim(),
  proveedor: b.proveedor ? String(b.proveedor).trim() : '',
  lote: b.lote ? String(b.lote).trim() : '',
  vencimiento: b.vencimiento || null,
  stock: Number(b.stock),
  stockMinimo: Number(b.stockMinimo),
});

/**
 * @openapi
 * /api/productos:
 *   get:
 *     tags: [Inventario]
 *     summary: Lista los productos del inventario
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: categoria
 *         schema: { type: string }
 *         description: Filtra por categoría
 *     responses:
 *       200:
 *         description: Lista de productos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Producto' }
 *       401: { description: No autorizado }
 *   post:
 *     tags: [Inventario]
 *     summary: Registra un nuevo producto
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProductoEntrada' }
 *     responses:
 *       201:
 *         description: Producto creado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Producto' }
 *       400: { description: Datos inválidos }
 */
router.get('/', (req, res) => {
  const { categoria } = req.query;
  const lista = categoria ? db.productos.filter((p) => p.categoria === categoria) : db.productos;
  res.json(lista);
});

router.post('/', (req, res) => {
  const errores = validarProducto(req.body || {});
  if (errores.length) return res.status(400).json({ mensaje: errores.join('. ') });
  const nuevo = { id: db.siguienteId('productos'), ...normalizar(req.body) };
  db.productos.push(nuevo);
  res.status(201).json(nuevo);
});

/**
 * @openapi
 * /api/productos/{id}:
 *   get:
 *     tags: [Inventario]
 *     summary: Obtiene un producto por su id
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Producto encontrado }
 *       404: { description: No existe }
 *   put:
 *     tags: [Inventario]
 *     summary: Actualiza un producto
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProductoEntrada' }
 *     responses:
 *       200: { description: Producto actualizado }
 *       400: { description: Datos inválidos }
 *       404: { description: No existe }
 *   delete:
 *     tags: [Inventario]
 *     summary: Elimina un producto
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Eliminado }
 *       404: { description: No existe }
 */
const buscar = (id) => db.productos.find((p) => p.id === Number(id));

router.get('/:id', (req, res) => {
  const producto = buscar(req.params.id);
  if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  res.json(producto);
});

router.put('/:id', (req, res) => {
  const producto = buscar(req.params.id);
  if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  const errores = validarProducto(req.body || {});
  if (errores.length) return res.status(400).json({ mensaje: errores.join('. ') });
  Object.assign(producto, normalizar(req.body));
  res.json(producto);
});

router.delete('/:id', (req, res) => {
  const indice = db.productos.findIndex((p) => p.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ mensaje: 'Producto no encontrado' });
  db.productos.splice(indice, 1);
  res.status(204).end();
});

/**
 * @openapi
 * /api/productos/{id}/movimientos:
 *   post:
 *     tags: [Inventario]
 *     summary: Registra una entrada o salida de stock
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Movimiento' }
 *     responses:
 *       201: { description: Movimiento registrado; devuelve el producto actualizado }
 *       400: { description: Cantidad inválida o stock insuficiente }
 *       404: { description: Producto no encontrado }
 */
router.post('/:id/movimientos', (req, res) => {
  const producto = buscar(req.params.id);
  if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });

  const { tipo, cantidad, nota = '' } = req.body || {};
  const n = Number(cantidad);
  if (!['entrada', 'salida'].includes(tipo)) return res.status(400).json({ mensaje: 'El tipo debe ser entrada o salida' });
  if (!Number.isInteger(n) || n < 1) return res.status(400).json({ mensaje: 'La cantidad debe ser un entero mayor que 0' });
  if (tipo === 'salida' && n > producto.stock) return res.status(400).json({ mensaje: 'Stock insuficiente' });

  producto.stock += tipo === 'entrada' ? n : -n;
  db.movimientos.push({
    id: db.siguienteId('movimientos'),
    productoId: producto.id,
    tipo,
    cantidad: n,
    nota,
    usuarioId: req.usuarioId,
    fecha: new Date().toISOString(),
  });
  res.status(201).json(producto);
});

module.exports = router;
