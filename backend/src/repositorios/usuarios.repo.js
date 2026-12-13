const { obtenerDb } = require('../data/db');

const buscarPorUsuario = (usuario) =>
  obtenerDb().prepare('SELECT id, usuario, nombre, rol, hash FROM usuarios WHERE usuario = ?').get(String(usuario || ''));

const buscarPorId = (id) => obtenerDb().prepare('SELECT id, usuario, nombre, rol FROM usuarios WHERE id = ?').get(Number(id));

module.exports = { buscarPorUsuario, buscarPorId };
