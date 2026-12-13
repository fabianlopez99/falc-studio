const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite'); // SQLite incluido en Node.js ≥ 22.5 (sin instalar nada)
const config = require('../config');
const { sembrar } = require('./semilla');

/**
 * Capa de persistencia: base de datos relacional SQLite guardada en un archivo.
 * Los datos sobreviven a los reinicios del servidor (a diferencia de la versión 1, en memoria).
 */
const ESQUEMA = `
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS usuarios (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario   TEXT    NOT NULL UNIQUE,
    nombre    TEXT    NOT NULL,
    rol       TEXT    NOT NULL CHECK (rol IN ('admin', 'artista')),
    hash      TEXT    NOT NULL,
    creado_en TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS productos (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre         TEXT    NOT NULL,
    categoria      TEXT    NOT NULL,
    proveedor      TEXT    NOT NULL DEFAULT '',
    lote           TEXT    NOT NULL DEFAULT '',
    vencimiento    TEXT,
    stock          INTEGER NOT NULL CHECK (stock >= 0),
    stock_minimo   INTEGER NOT NULL CHECK (stock_minimo >= 0),
    precio         REAL    NOT NULL DEFAULT 0 CHECK (precio >= 0),
    creado_en      TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS movimientos (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    tipo        TEXT    NOT NULL CHECK (tipo IN ('entrada', 'salida')),
    cantidad    INTEGER NOT NULL CHECK (cantidad > 0),
    nota        TEXT    NOT NULL DEFAULT '',
    usuario_id  INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha       TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_movimientos_producto ON movimientos(producto_id);

  CREATE TABLE IF NOT EXISTS trabajos (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo      TEXT NOT NULL,
    estilo      TEXT NOT NULL,
    artista     TEXT NOT NULL DEFAULT '',
    descripcion TEXT NOT NULL DEFAULT '',
    imagen_url  TEXT NOT NULL,
    creado_en   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS citas (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre          TEXT NOT NULL,
    telefono        TEXT NOT NULL,
    correo          TEXT NOT NULL DEFAULT '',
    estilo          TEXT NOT NULL DEFAULT '',
    zona            TEXT NOT NULL DEFAULT '',
    tamano          TEXT NOT NULL DEFAULT '',
    descripcion     TEXT NOT NULL,
    fecha_preferida TEXT NOT NULL,
    estado          TEXT NOT NULL DEFAULT 'pendiente'
                    CHECK (estado IN ('pendiente', 'confirmada', 'realizada', 'cancelada')),
    creado_en       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

let db = null;

/** Abre (o crea) la base de datos, aplica el esquema y carga datos de ejemplo si está vacía */
function conectar(ruta = config.DB_PATH) {
  if (ruta !== ':memory:') fs.mkdirSync(path.dirname(ruta), { recursive: true });
  db = new DatabaseSync(ruta);
  db.exec(ESQUEMA);
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM usuarios').get();
  if (total === 0) sembrar(db);
  return db;
}

function obtenerDb() {
  return db || conectar();
}

/** Ejecuta varias operaciones como una sola transacción (todo o nada) */
function transaccion(fn) {
  const conexion = obtenerDb();
  conexion.exec('BEGIN');
  try {
    const resultado = fn(conexion);
    conexion.exec('COMMIT');
    return resultado;
  } catch (error) {
    conexion.exec('ROLLBACK');
    throw error;
  }
}

function cerrar() {
  if (db) db.close();
  db = null;
}

module.exports = { conectar, obtenerDb, transaccion, cerrar };
