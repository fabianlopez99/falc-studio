const { obtenerDb } = require('../data/db');

const ESTADOS = ['pendiente', 'confirmada', 'realizada', 'cancelada'];

const COLUMNAS = `id, nombre, telefono, correo, estilo, zona, tamano, descripcion,
  fecha_preferida AS fechaPreferida, estado, creado_en AS creadoEn`;

const listar = ({ estado } = {}) =>
  estado
    ? obtenerDb().prepare(`SELECT ${COLUMNAS} FROM citas WHERE estado = ? ORDER BY fecha_preferida`).all(estado)
    : obtenerDb()
        .prepare(
          `SELECT ${COLUMNAS} FROM citas
           ORDER BY CASE estado WHEN 'pendiente' THEN 0 WHEN 'confirmada' THEN 1 ELSE 2 END, fecha_preferida`
        )
        .all();

const buscarPorId = (id) => obtenerDb().prepare(`SELECT ${COLUMNAS} FROM citas WHERE id = ?`).get(Number(id));

function crear(c) {
  const { lastInsertRowid } = obtenerDb()
    .prepare(
      `INSERT INTO citas (nombre, telefono, correo, estilo, zona, tamano, descripcion, fecha_preferida)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(c.nombre, c.telefono, c.correo, c.estilo, c.zona, c.tamano, c.descripcion, c.fechaPreferida);
  return buscarPorId(lastInsertRowid);
}

function cambiarEstado(id, estado) {
  const { changes } = obtenerDb().prepare('UPDATE citas SET estado = ? WHERE id = ?').run(estado, Number(id));
  return changes ? buscarPorId(id) : null;
}

module.exports = { ESTADOS, listar, buscarPorId, crear, cambiarEstado };
