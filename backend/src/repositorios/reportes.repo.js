const { obtenerDb } = require('../data/db');
const productos = require('./productos.repo');

/** Indicadores para el panel de control (dashboard) */
function resumen(diasAviso) {
  const db = obtenerDb();
  const inventario = db
    .prepare(
      `SELECT COUNT(*) AS totalProductos,
              COALESCE(SUM(stock), 0) AS unidades,
              COALESCE(SUM(stock * precio), 0) AS valorInventario,
              COALESCE(SUM(CASE WHEN stock <= stock_minimo THEN 1 ELSE 0 END), 0) AS stockBajo,
              COALESCE(SUM(CASE WHEN vencimiento IS NOT NULL AND vencimiento <= date('now', ?) THEN 1 ELSE 0 END), 0) AS porVencer
       FROM productos`
    )
    .get(`+${diasAviso} days`);

  const citasPendientes = db.prepare("SELECT COUNT(*) AS n FROM citas WHERE estado = 'pendiente'").get().n;
  const trabajosPublicados = db.prepare('SELECT COUNT(*) AS n FROM trabajos').get().n;

  const consumoPorCategoria = db
    .prepare(
      `SELECT p.categoria, SUM(m.cantidad) AS unidades
       FROM movimientos m JOIN productos p ON p.id = m.producto_id
       WHERE m.tipo = 'salida' AND m.fecha >= datetime('now', '-30 days')
       GROUP BY p.categoria ORDER BY unidades DESC`
    )
    .all();

  const stockPorCategoria = db
    .prepare('SELECT categoria, SUM(stock) AS unidades, SUM(stock * precio) AS valor FROM productos GROUP BY categoria ORDER BY valor DESC')
    .all();

  return {
    ...inventario,
    citasPendientes,
    trabajosPublicados,
    consumoPorCategoria,
    stockPorCategoria,
    movimientosRecientes: productos.movimientosRecientes(6),
  };
}

/** Inventario en formato CSV (separador ";" para que Excel en español lo abra en columnas) */
function inventarioCsv() {
  const filas = productos.listar({ orden: 'categoria' });
  const escapar = (v) => {
    const t = v === null || v === undefined ? '' : String(v);
    return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const encabezado = ['ID', 'Producto', 'Categoría', 'Proveedor', 'Lote', 'Vencimiento', 'Stock', 'Stock mínimo', 'Precio unitario', 'Valor total', 'Estado'];
  const lineas = filas.map((p) =>
    [p.id, p.nombre, p.categoria, p.proveedor, p.lote, p.vencimiento, p.stock, p.stockMinimo, p.precio, p.stock * p.precio,
      p.stock <= p.stockMinimo ? 'Reabastecer' : 'OK'].map(escapar).join(';')
  );
  return `﻿${[encabezado.join(';'), ...lineas].join('\r\n')}\r\n`;
}

module.exports = { resumen, inventarioCsv };
