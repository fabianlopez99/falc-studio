const { Router } = require('express');
const db = require('../data/db');
const requiereAuth = require('../middleware/auth');

const router = Router();

/**
 * @openapi
 * /api/galeria:
 *   get:
 *     tags: [Galería]
 *     summary: Lista pública de trabajos publicados
 *     parameters:
 *       - in: query
 *         name: estilo
 *         schema: { type: string }
 *         description: Filtra por estilo (p. ej., Fine Line)
 *     responses:
 *       200:
 *         description: Trabajos de la galería
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Trabajo' }
 *   post:
 *     tags: [Galería]
 *     summary: Publica un nuevo trabajo (solo administrador)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titulo, estilo, imagenUrl]
 *             properties:
 *               titulo: { type: string }
 *               estilo: { type: string }
 *               artista: { type: string }
 *               imagenUrl: { type: string }
 *     responses:
 *       201: { description: Trabajo publicado }
 *       400: { description: Datos incompletos }
 *       401: { description: No autorizado }
 */
router.get('/', (req, res) => {
  const { estilo } = req.query;
  res.json(estilo ? db.trabajos.filter((t) => t.estilo === estilo) : db.trabajos);
});

router.post('/', requiereAuth, (req, res) => {
  const { titulo, estilo, artista = '', imagenUrl } = req.body || {};
  if (!titulo || !estilo || !imagenUrl) {
    return res.status(400).json({ mensaje: 'Título, estilo e imagen son obligatorios' });
  }
  const trabajo = { id: db.siguienteId('trabajos'), titulo, estilo, artista, imagenUrl };
  db.trabajos.push(trabajo);
  res.status(201).json(trabajo);
});

/**
 * @openapi
 * /api/galeria/{id}:
 *   delete:
 *     tags: [Galería]
 *     summary: Retira un trabajo de la galería
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Eliminado }
 *       404: { description: No existe }
 */
router.delete('/:id', requiereAuth, (req, res) => {
  const i = db.trabajos.findIndex((t) => t.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ mensaje: 'Trabajo no encontrado' });
  db.trabajos.splice(i, 1);
  res.status(204).end();
});

module.exports = router;
