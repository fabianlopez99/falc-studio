const { crearHash } = require('../utils/seguridad');

/** Datos de ejemplo para demostrar la aplicación (se cargan solo si la base está vacía) */
const enDias = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
const haceDias = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 19).replace('T', ' ');

function sembrar(db) {
  const usuario = db.prepare('INSERT INTO usuarios (usuario, nombre, rol, hash) VALUES (?, ?, ?, ?)');
  usuario.run('admin', 'Administrador FALC', 'admin', crearHash('falc2026'));
  usuario.run('artista', 'Fabián (artista)', 'artista', crearHash('tinta2026'));

  const producto = db.prepare(
    `INSERT INTO productos (nombre, categoria, proveedor, lote, vencimiento, stock, stock_minimo, precio)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  [
    ['Tinta negra 30 ml', 'Tintas', 'Dynamic Colors', 'L-2026-08', enDias(240), 12, 5, 65000],
    ['Tinta roja 30 ml', 'Tintas', 'Eternal Ink', 'E-5521', enDias(18), 4, 3, 72000],
    ['Cartuchos 3RL (caja x20)', 'Agujas y cartuchos', 'Cheyenne', 'C-114', enDias(400), 3, 4, 98000],
    ['Cartuchos 7RM (caja x20)', 'Agujas y cartuchos', 'Kwadron', 'K-208', enDias(380), 6, 4, 92000],
    ['Guantes de nitrilo (caja x100)', 'Bioseguridad', 'Medisafe', 'G-77', enDias(25), 8, 3, 28000],
    ['Film protector (rollo)', 'Bioseguridad', 'Saniderm', 'F-09', enDias(180), 2, 2, 85000],
    ['Jabón verde 500 ml', 'Higiene', 'Dermacare', 'J-31', enDias(300), 5, 2, 24000],
    ['Papel hectográfico (x100)', 'Transferencia', 'Spirit', 'P-12', null, 1, 2, 120000],
  ].forEach((p) => producto.run(...p));

  const movimiento = db.prepare('INSERT INTO movimientos (producto_id, tipo, cantidad, nota, usuario_id, fecha) VALUES (?, ?, ?, ?, ?, ?)');
  [
    [1, 'entrada', 6, 'Compra mensual', 1, haceDias(20)],
    [1, 'salida', 2, 'Sesión cliente #41', 2, haceDias(12)],
    [3, 'salida', 2, 'Sesión cliente #42', 2, haceDias(8)],
    [5, 'salida', 1, 'Jornada de sábado', 2, haceDias(5)],
    [2, 'salida', 1, 'Sesión cliente #45', 2, haceDias(3)],
    [6, 'salida', 1, 'Sesión cliente #46', 2, haceDias(1)],
  ].forEach((m) => movimiento.run(...m));

  const trabajo = db.prepare('INSERT INTO trabajos (titulo, estilo, artista, descripcion, imagen_url) VALUES (?, ?, ?, ?, ?)');
  [
    ['Rosa en black & grey', 'Black & Grey', 'Fabián', 'Antebrazo, sesión de 4 horas.', 'https://picsum.photos/seed/falc-rosa/600/600'],
    ['Línea fina floral', 'Fine Line', 'Fabián', 'Composición botánica en la clavícula.', 'https://picsum.photos/seed/falc-fineline/600/600'],
    ['Tradicional golondrina', 'Tradicional', 'Invitado', 'Colores sólidos y contorno grueso.', 'https://picsum.photos/seed/falc-golondrina/600/600'],
    ['Retrato realista', 'Realismo', 'Fabián', 'Retrato en escala de grises, 2 sesiones.', 'https://picsum.photos/seed/falc-retrato/600/600'],
    ['Mandala geométrico', 'Geométrico', 'Invitado', 'Simetría radial en la espalda alta.', 'https://picsum.photos/seed/falc-mandala/600/600'],
    ['Lettering cursivo', 'Fine Line', 'Fabián', 'Frase en caligrafía fina.', 'https://picsum.photos/seed/falc-lettering/600/600'],
  ].forEach((t) => trabajo.run(...t));

  const cita = db.prepare(
    `INSERT INTO citas (nombre, telefono, correo, estilo, zona, tamano, descripcion, fecha_preferida, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  cita.run('Laura Gómez', '3001234567', 'laura@correo.com', 'Fine Line', 'Muñeca', 'Pequeño', 'Una golondrina minimalista con iniciales.', enDias(6), 'pendiente');
  cita.run('Andrés Ruiz', '3109876543', '', 'Black & Grey', 'Antebrazo', 'Mediano', 'León realista con reloj de arena.', enDias(10), 'confirmada');
}

module.exports = { sembrar };
