const { Router } = require('express');
const productos = require('../repositorios/productos.repo');
const { requiereAuth, requiereRol } = require('../middleware/auth');
const { crearValidador } = require('../utils/validacion');
const { noEncontrado, datosInvalidos } = require('../utils/errores');

const router = Router();
router.use(requiereAuth); // Todo el inventario es privado

/** Valida y normaliza los datos de un producto; lanza 400 si hay errores */
function validarProducto(body) {
  const v = crearValidador(body);
  const datos = {
    nombre: v.texto('nombre', 'El nombre', { requerido: true, max: 120 }),
    categoria: v.texto('categoria', 'La categoría', { requerido: true, max: 60 }),
    proveedor: v.texto('proveedor', 'El proveedor', { max: 80 }),
    lote: v.texto('lote', 'El lote', { max: 40 }),
    vencimiento: v.fecha('vencimiento', 'La fecha de vencimiento'),
    stock: v.entero('stock', 'El stock', { min: 0, max: 100000 }),
    stockMinimo: v.entero('stockMinimo', 'El stock mínimo', { min: 0, max: 100000 }),
    precio: v.numero('precio', 'El precio', { min: 0 }),
  };
  if (v.errores.length) throw datosInvalidos(v.errores);
  return datos;
}

/**
 * @openapi
 * /api/productos:
 *   get:
 *     tags: [Inventario]
 *     summary: Lista los productos (búsqueda, filtro por categoría y orden)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string }, description: Texto a buscar en nombre, categoría, proveedor o lote }
 *       - { in: query, name: categoria, schema: { type: string } }
 *       - { in: query, name: orden, schema: { type: string, enum: [nombre, categoria, stock, vencimiento, valor] } }
 *     responses:
 *       200:
 *         description: Lista de productos
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Producto' } }
 *       401: { description: No autorizado }
 *   post:
 *     tags: [Inventario]
 *     summary: Registra un nuevo producto (solo administrador)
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
 *       403: { description: Sin permisos }
 */
router.get('/', (req, res) => {
  const { q, categoria, orden } = req.query;
  res.json(productos.listar({ q, categoria, orden }));
});

router.post('/', requiereRol('admin'), (req, res) => {
  res.status(201).json(productos.crear(validarProducto(req.body || {})));
});

/**
 * @openapi
 * /api/productos/categorias:
 *   get:
 *     tags: [Inventario]
 *     summary: Categorías existentes (para filtros y formularios)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Arreglo de nombres de categoría }
 */
router.get('/categorias', (req, res) => res.json(productos.categorias()));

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
 *     summary: Actualiza un producto (solo administrador)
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
 *     summary: Elimina un producto y su historial (solo administrador)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Eliminado }
 *       404: { description: No existe }
 */
router.get('/:id', (req, res) => {
  const producto = productos.buscarPorId(req.params.id);
  if (!producto) throw noEncontrado('Producto');
  res.json(producto);
});

router.put('/:id', requiereRol('admin'), (req, res) => {
  const datos = validarProducto(req.body || {});
  const producto = productos.actualizar(req.params.id, datos);
  if (!producto) throw noEncontrado('Producto');
  res.json(producto);
});

router.delete('/:id', requiereRol('admin'), (req, res) => {
  if (!productos.eliminar(req.params.id)) throw noEncontrado('Producto');
  res.status(204).end();
});

/**
 * @openapi
 * /api/productos/{id}/movimientos:
 *   get:
 *     tags: [Inventario]
 *     summary: Historial de entradas y salidas de un producto
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200:
 *         description: Movimientos del producto, del más reciente al más antiguo
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/MovimientoDetalle' } }
 *       404: { description: Producto no encontrado }
 *   post:
 *     tags: [Inventario]
 *     summary: Registra una entrada (compra) o salida (consumo) de stock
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
router.get('/:id/movimientos', (req, res) => {
  if (!productos.buscarPorId(req.params.id)) throw noEncontrado('Producto');
  res.json(productos.movimientosDe(req.params.id));
});

router.post('/:id/movimientos', (req, res) => {
  const v = crearValidador(req.body || {});
  const tipo = v.opcion('tipo', 'El tipo', ['entrada', 'salida']);
  const cantidad = v.entero('cantidad', 'La cantidad', { min: 1, max: 10000 });
  const nota = v.texto('nota', 'La nota', { max: 200 });
  if (v.errores.length) throw datosInvalidos(v.errores);
  res.status(201).json(productos.registrarMovimiento(req.params.id, { tipo, cantidad, nota }, req.usuario.id));
});

module.exports = router;
