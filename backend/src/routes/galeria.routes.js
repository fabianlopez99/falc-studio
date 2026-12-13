const { Router } = require('express');
const trabajos = require('../repositorios/trabajos.repo');
const { requiereAuth, requiereRol } = require('../middleware/auth');
const { crearValidador } = require('../utils/validacion');
const { noEncontrado, datosInvalidos } = require('../utils/errores');

const router = Router();

function validarTrabajo(body) {
  const v = crearValidador(body);
  const datos = {
    titulo: v.texto('titulo', 'El título', { requerido: true, max: 100 }),
    estilo: v.texto('estilo', 'El estilo', { requerido: true, max: 40 }),
    artista: v.texto('artista', 'El artista', { max: 60 }),
    descripcion: v.texto('descripcion', 'La descripción', { max: 300 }),
    imagenUrl: v.url('imagenUrl', 'La URL de la imagen', { requerido: true }),
  };
  if (v.errores.length) throw datosInvalidos(v.errores);
  return datos;
}

/**
 * @openapi
 * /api/galeria:
 *   get:
 *     tags: [Galería]
 *     summary: Lista pública de trabajos publicados
 *     parameters:
 *       - { in: query, name: estilo, schema: { type: string }, description: Filtra por estilo (p. ej., Fine Line) }
 *     responses:
 *       200:
 *         description: Trabajos de la galería
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Trabajo' } }
 *   post:
 *     tags: [Galería]
 *     summary: Publica un nuevo trabajo (administrador o artista)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TrabajoEntrada' }
 *     responses:
 *       201: { description: Trabajo publicado }
 *       400: { description: Datos incompletos }
 *       401: { description: No autorizado }
 */
router.get('/', (req, res) => res.json(trabajos.listar({ estilo: req.query.estilo })));

router.post('/', requiereAuth, (req, res) => {
  res.status(201).json(trabajos.crear(validarTrabajo(req.body || {})));
});

/**
 * @openapi
 * /api/galeria/estilos:
 *   get:
 *     tags: [Galería]
 *     summary: Estilos disponibles con la cantidad de trabajos de cada uno
 *     responses:
 *       200: { description: 'Arreglo de objetos con estilo y total' }
 */
router.get('/estilos', (req, res) => res.json(trabajos.estilos()));

/**
 * @openapi
 * /api/galeria/{id}:
 *   put:
 *     tags: [Galería]
 *     summary: Edita un trabajo publicado
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TrabajoEntrada' }
 *     responses:
 *       200: { description: Trabajo actualizado }
 *       404: { description: No existe }
 *   delete:
 *     tags: [Galería]
 *     summary: Retira un trabajo de la galería (solo administrador)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Eliminado }
 *       404: { description: No existe }
 */
router.put('/:id', requiereAuth, (req, res) => {
  const trabajo = trabajos.actualizar(req.params.id, validarTrabajo(req.body || {}));
  if (!trabajo) throw noEncontrado('Trabajo');
  res.json(trabajo);
});

router.delete('/:id', requiereAuth, requiereRol('admin'), (req, res) => {
  if (!trabajos.eliminar(req.params.id)) throw noEncontrado('Trabajo');
  res.status(204).end();
});

module.exports = router;
