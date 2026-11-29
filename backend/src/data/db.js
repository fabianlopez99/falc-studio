/**
 * Almacenamiento en memoria para fines académicos.
 * En producción se reemplaza por una base de datos relacional (p. ej., PostgreSQL o MySQL).
 */
const hoy = new Date();
const enDias = (d) => new Date(hoy.getTime() + d * 86400000).toISOString().slice(0, 10);

const db = {
  usuarios: [
    // Contraseña de demostración; en producción se almacena cifrada (bcrypt)
    { id: 1, usuario: 'admin', contrasena: 'falc2026', nombre: 'Administrador FALC', rol: 'admin' },
  ],
  sesiones: new Map(), // token -> id de usuario
  productos: [
    { id: 1, nombre: 'Tinta negra 30 ml', categoria: 'Tintas', proveedor: 'Dynamic Colors', lote: 'L-2026-08', vencimiento: enDias(240), stock: 12, stockMinimo: 5 },
    { id: 2, nombre: 'Cartuchos 3RL (caja x20)', categoria: 'Agujas y cartuchos', proveedor: 'Cheyenne', lote: 'C-114', vencimiento: enDias(400), stock: 3, stockMinimo: 4 },
    { id: 3, nombre: 'Guantes de nitrilo (caja x100)', categoria: 'Bioseguridad', proveedor: 'Medisafe', lote: 'G-77', vencimiento: enDias(25), stock: 8, stockMinimo: 3 },
    { id: 4, nombre: 'Film protector (rollo)', categoria: 'Bioseguridad', proveedor: 'Saniderm', lote: 'F-09', vencimiento: enDias(180), stock: 2, stockMinimo: 2 },
  ],
  movimientos: [],
  trabajos: [
    { id: 1, titulo: 'Rosa en black & grey', estilo: 'Black & Grey', artista: 'Fabián', imagenUrl: 'https://picsum.photos/seed/falc-rosa/600/600' },
    { id: 2, titulo: 'Línea fina floral', estilo: 'Fine Line', artista: 'Fabián', imagenUrl: 'https://picsum.photos/seed/falc-fineline/600/600' },
    { id: 3, titulo: 'Tradicional golondrina', estilo: 'Tradicional', artista: 'Invitado', imagenUrl: 'https://picsum.photos/seed/falc-golondrina/600/600' },
  ],
  secuencias: { productos: 4, movimientos: 0, trabajos: 3 },
};

db.siguienteId = (tabla) => ++db.secuencias[tabla];

module.exports = db;
