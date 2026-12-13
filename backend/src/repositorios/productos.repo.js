const { obtenerDb, transaccion } = require('../data/db');
const { ErrorHttp } = require('../utils/errores');

/** Acceso a datos del inventario (consultas SQL parametrizadas: evitan inyección SQL) */
const COLUMNAS = `p.id, p.nombre, p.categoria, p.proveedor, p.lote, p.vencimiento, p.stock,
  p.stock_minimo AS stockMinimo, p.precio, p.creado_en AS creadoEn, p.actualizado_en AS actualizadoEn`;

const ORDENES = {
  nombre: 'p.nombre COLLATE NOCASE',
  categoria: 'p.categoria COLLATE NOCASE, p.nombre COLLATE NOCASE',
  stock: 'p.stock, p.nombre COLLATE NOCASE',
  vencimiento: 'p.vencimiento IS NULL, p.vencimiento',
  valor: 'p.stock * p.precio DESC',
};

function listar({ q, categoria, orden } = {}) {
  const condiciones = [];
  const parametros = [];
  if (categoria) {
    condiciones.push('p.categoria = ?');
    parametros.push(categoria);
  }
  if (q) {
    condiciones.push('(p.nombre LIKE ? OR p.categoria LIKE ? OR p.proveedor LIKE ? OR p.lote LIKE ?)');
    const patron = `%${q}%`;
    parametros.push(patron, patron, patron, patron);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const orderBy = ORDENES[orden] || ORDENES.nombre;
  return obtenerDb().prepare(`SELECT ${COLUMNAS} FROM productos p ${where} ORDER BY ${orderBy}`).all(...parametros);
}

const buscarPorId = (id) => obtenerDb().prepare(`SELECT ${COLUMNAS} FROM productos p WHERE p.id = ?`).get(Number(id));

const categorias = () =>
  obtenerDb()
    .prepare('SELECT DISTINCT categoria FROM productos ORDER BY categoria COLLATE NOCASE')
    .all()
    .map((f) => f.categoria);

function crear(d) {
  const { lastInsertRowid } = obtenerDb()
    .prepare(
      `INSERT INTO productos (nombre, categoria, proveedor, lote, vencimiento, stock, stock_minimo, precio)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(d.nombre, d.categoria, d.proveedor, d.lote, d.vencimiento, d.stock, d.stockMinimo, d.precio);
  return buscarPorId(lastInsertRowid);
}

function actualizar(id, d) {
  const { changes } = obtenerDb()
    .prepare(
      `UPDATE productos SET nombre = ?, categoria = ?, proveedor = ?, lote = ?, vencimiento = ?,
         stock = ?, stock_minimo = ?, precio = ?, actualizado_en = CURRENT_TIMESTAMP
       WHERE id = ?`
    )
    .run(d.nombre, d.categoria, d.proveedor, d.lote, d.vencimiento, d.stock, d.stockMinimo, d.precio, Number(id));
  return changes ? buscarPorId(id) : null;
}

const eliminar = (id) => obtenerDb().prepare('DELETE FROM productos WHERE id = ?').run(Number(id)).changes > 0;

/** Registra una entrada o salida y actualiza el stock en una sola transacción */
function registrarMovimiento(productoId, { tipo, cantidad, nota }, usuarioId) {
  return transaccion((db) => {
    const producto = db.prepare('SELECT id, stock FROM productos WHERE id = ?').get(Number(productoId));
    if (!producto) throw new ErrorHttp(404, 'Producto no encontrado');
    if (tipo === 'salida' && cantidad > producto.stock) {
      throw new ErrorHttp(400, `Stock insuficiente: solo hay ${producto.stock} unidades`);
    }
    const nuevoStock = producto.stock + (tipo === 'entrada' ? cantidad : -cantidad);
    db.prepare('UPDATE productos SET stock = ?, actualizado_en = CURRENT_TIMESTAMP WHERE id = ?').run(nuevoStock, producto.id);
    db.prepare('INSERT INTO movimientos (producto_id, tipo, cantidad, nota, usuario_id) VALUES (?, ?, ?, ?, ?)').run(
      producto.id,
      tipo,
      cantidad,
      nota,
      usuarioId
    );
    return buscarPorId(producto.id);
  });
}

const COLUMNAS_MOV = `m.id, m.producto_id AS productoId, pr.nombre AS producto, m.tipo, m.cantidad, m.nota,
  m.fecha, COALESCE(u.nombre, '—') AS usuario`;

const movimientosDe = (productoId) =>
  obtenerDb()
    .prepare(
      `SELECT ${COLUMNAS_MOV} FROM movimientos m
       JOIN productos pr ON pr.id = m.producto_id
       LEFT JOIN usuarios u ON u.id = m.usuario_id
       WHERE m.producto_id = ? ORDER BY m.fecha DESC, m.id DESC`
    )
    .all(Number(productoId));

const movimientosRecientes = (limite = 10) =>
  obtenerDb()
    .prepare(
      `SELECT ${COLUMNAS_MOV} FROM movimientos m
       JOIN productos pr ON pr.id = m.producto_id
       LEFT JOIN usuarios u ON u.id = m.usuario_id
       ORDER BY m.fecha DESC, m.id DESC LIMIT ?`
    )
    .all(Number(limite));

function alertas(dias) {
  const db = obtenerDb();
  return {
    dias,
    stockBajo: db.prepare(`SELECT ${COLUMNAS} FROM productos p WHERE p.stock <= p.stock_minimo ORDER BY p.stock - p.stock_minimo`).all(),
    porVencer: db
      .prepare(
        `SELECT ${COLUMNAS} FROM productos p
         WHERE p.vencimiento IS NOT NULL AND p.vencimiento <= date('now', ?)
         ORDER BY p.vencimiento`
      )
      .all(`+${Number(dias)} days`),
  };
}

module.exports = {
  listar,
  buscarPorId,
  categorias,
  crear,
  actualizar,
  eliminar,
  registrarMovimiento,
  movimientosDe,
  movimientosRecientes,
  alertas,
};
