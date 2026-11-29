const { Router } = require('express');
const crypto = require('crypto');
const db = require('../data/db');

const router = Router();

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Autenticación]
 *     summary: Inicia sesión y devuelve un token de acceso
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [usuario, contrasena]
 *             properties:
 *               usuario: { type: string, example: admin }
 *               contrasena: { type: string, example: falc2026 }
 *     responses:
 *       200:
 *         description: Credenciales válidas
 *       401:
 *         description: Credenciales inválidas
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/login', (req, res) => {
  const { usuario, contrasena } = req.body || {};
  const encontrado = db.usuarios.find((u) => u.usuario === usuario && u.contrasena === contrasena);
  if (!encontrado) return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });

  const token = crypto.randomBytes(24).toString('hex');
  db.sesiones.set(token, encontrado.id);
  res.json({ token, usuario: { id: encontrado.id, nombre: encontrado.nombre, rol: encontrado.rol } });
});

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags: [Autenticación]
 *     summary: Cierra la sesión actual
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       204: { description: Sesión cerrada }
 */
router.post('/logout', (req, res) => {
  const token = (req.headers.authorization || '').split(' ')[1];
  db.sesiones.delete(token);
  res.status(204).end();
});

module.exports = router;
