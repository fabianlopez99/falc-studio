const { Router } = require('express');
const config = require('../config');
const usuarios = require('../repositorios/usuarios.repo');
const { verificarHash, firmarToken } = require('../utils/seguridad');
const { requiereAuth, revocarToken } = require('../middleware/auth');
const { crearLimitador } = require('../middleware/seguridad');

const router = Router();
const limitadorLogin = crearLimitador({ maximo: 5, ventanaMs: 15 * 60 * 1000 });

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Autenticación]
 *     summary: Inicia sesión y devuelve un token JWT (válido 8 horas)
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
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Sesion' }
 *       401: { description: Credenciales inválidas }
 *       429: { description: Demasiados intentos fallidos }
 */
router.post('/login', limitadorLogin, (req, res) => {
  const { usuario, contrasena } = req.body || {};
  const encontrado = usuarios.buscarPorUsuario(usuario);
  if (!encontrado || !verificarHash(contrasena || '', encontrado.hash)) {
    req.registrarFallo();
    return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
  }
  req.limpiarIntentos();
  const datos = { id: encontrado.id, usuario: encontrado.usuario, nombre: encontrado.nombre, rol: encontrado.rol };
  const token = firmarToken({ sub: datos.id, usuario: datos.usuario, nombre: datos.nombre, rol: datos.rol }, config.JWT_SECRET, config.JWT_HORAS);
  res.json({ token, expiraEnHoras: config.JWT_HORAS, usuario: datos });
});

/**
 * @openapi
 * /api/auth/yo:
 *   get:
 *     tags: [Autenticación]
 *     summary: Devuelve el usuario de la sesión actual (verifica que el token siga vigente)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Usuario autenticado }
 *       401: { description: Token inválido o expirado }
 */
router.get('/yo', requiereAuth, (req, res) => res.json(req.usuario));

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags: [Autenticación]
 *     summary: Cierra la sesión actual (invalida el token)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       204: { description: Sesión cerrada }
 */
router.post('/logout', requiereAuth, (req, res) => {
  revocarToken(req.tokenJti);
  res.status(204).end();
});

router.limitadorLogin = limitadorLogin;
module.exports = router;
