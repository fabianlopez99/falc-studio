const { Router } = require('express');
const citas = require('../repositorios/citas.repo');
const { requiereAuth } = require('../middleware/auth');
const { crearValidador } = require('../utils/validacion');
const { noEncontrado, datosInvalidos } = require('../utils/errores');

const router = Router();

/**
 * @openapi
 * /api/citas:
 *   post:
 *     tags: [Citas]
 *     summary: Solicitud pública de cita (formulario "Agenda tu cita")
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CitaEntrada' }
 *     responses:
 *       201: { description: Solicitud registrada con estado "pendiente" }
 *       400: { description: Datos inválidos }
 *   get:
 *     tags: [Citas]
 *     summary: Lista las solicitudes de cita (personal del estudio)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: estado, schema: { type: string, enum: [pendiente, confirmada, realizada, cancelada] } }
 *     responses:
 *       200:
 *         description: Citas ordenadas por estado y fecha
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Cita' } }
 */
router.post('/', (req, res) => {
  const v = crearValidador(req.body || {});
  const datos = {
    nombre: v.texto('nombre', 'El nombre', { requerido: true, min: 3, max: 80 }),
    telefono: v.texto('telefono', 'El teléfono', { requerido: true, min: 7, max: 20 }),
    correo: v.correo('correo', 'El correo'),
    estilo: v.texto('estilo', 'El estilo', { max: 40 }),
    zona: v.texto('zona', 'La zona del cuerpo', { max: 40 }),
    tamano: v.texto('tamano', 'El tamaño', { max: 20 }),
    descripcion: v.texto('descripcion', 'La descripción de la idea', { requerido: true, min: 10, max: 500 }),
    fechaPreferida: v.fecha('fechaPreferida', 'La fecha preferida', { requerido: true, futura: true }),
  };
  if (datos.telefono && !/^[0-9+\s-]+$/.test(datos.telefono)) v.errores.push('El teléfono solo puede tener números, espacios, + y -');
  if (v.errores.length) throw datosInvalidos(v.errores);
  res.status(201).json(citas.crear(datos));
});

router.get('/', requiereAuth, (req, res) => {
  const { estado } = req.query;
  res.json(citas.listar({ estado: citas.ESTADOS.includes(estado) ? estado : undefined }));
});

/**
 * @openapi
 * /api/citas/{id}/estado:
 *   patch:
 *     tags: [Citas]
 *     summary: Cambia el estado de una cita
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [estado]
 *             properties:
 *               estado: { type: string, enum: [pendiente, confirmada, realizada, cancelada] }
 *     responses:
 *       200: { description: Cita actualizada }
 *       400: { description: Estado inválido }
 *       404: { description: No existe }
 */
router.patch('/:id/estado', requiereAuth, (req, res) => {
  const v = crearValidador(req.body || {});
  const estado = v.opcion('estado', 'El estado', citas.ESTADOS);
  if (v.errores.length) throw datosInvalidos(v.errores);
  const cita = citas.cambiarEstado(req.params.id, estado);
  if (!cita) throw noEncontrado('Cita');
  res.json(cita);
});

module.exports = router;
