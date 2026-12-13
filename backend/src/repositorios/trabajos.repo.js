const { obtenerDb } = require('../data/db');

const COLUMNAS = 'id, titulo, estilo, artista, descripcion, imagen_url AS imagenUrl, creado_en AS creadoEn';

const listar = ({ estilo } = {}) =>
  estilo
    ? obtenerDb().prepare(`SELECT ${COLUMNAS} FROM trabajos WHERE estilo = ? ORDER BY id DESC`).all(estilo)
    : obtenerDb().prepare(`SELECT ${COLUMNAS} FROM trabajos ORDER BY id DESC`).all();

const estilos = () =>
  obtenerDb()
    .prepare('SELECT estilo, COUNT(*) AS total FROM trabajos GROUP BY estilo ORDER BY estilo COLLATE NOCASE')
    .all();

const buscarPorId = (id) => obtenerDb().prepare(`SELECT ${COLUMNAS} FROM trabajos WHERE id = ?`).get(Number(id));

function crear(t) {
  const { lastInsertRowid } = obtenerDb()
    .prepare('INSERT INTO trabajos (titulo, estilo, artista, descripcion, imagen_url) VALUES (?, ?, ?, ?, ?)')
    .run(t.titulo, t.estilo, t.artista, t.descripcion, t.imagenUrl);
  return buscarPorId(lastInsertRowid);
}

function actualizar(id, t) {
  const { changes } = obtenerDb()
    .prepare('UPDATE trabajos SET titulo = ?, estilo = ?, artista = ?, descripcion = ?, imagen_url = ? WHERE id = ?')
    .run(t.titulo, t.estilo, t.artista, t.descripcion, t.imagenUrl, Number(id));
  return changes ? buscarPorId(id) : null;
}

const eliminar = (id) => obtenerDb().prepare('DELETE FROM trabajos WHERE id = ?').run(Number(id)).changes > 0;

module.exports = { listar, estilos, buscarPorId, crear, actualizar, eliminar };
