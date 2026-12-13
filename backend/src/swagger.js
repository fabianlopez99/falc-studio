const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const config = require('./config');

const producto = {
  nombre: { type: 'string', example: 'Tinta negra 30 ml' },
  categoria: { type: 'string', example: 'Tintas' },
  proveedor: { type: 'string', example: 'Dynamic Colors' },
  lote: { type: 'string', example: 'L-2026-08' },
  vencimiento: { type: 'string', format: 'date', nullable: true, example: '2027-03-01' },
  stock: { type: 'integer', minimum: 0, example: 12 },
  stockMinimo: { type: 'integer', minimum: 0, example: 5 },
  precio: { type: 'number', minimum: 0, example: 65000, description: 'Precio unitario en pesos colombianos' },
};

const trabajo = {
  titulo: { type: 'string', example: 'Rosa en black & grey' },
  estilo: { type: 'string', example: 'Black & Grey' },
  artista: { type: 'string', example: 'Fabián' },
  descripcion: { type: 'string', example: 'Antebrazo, sesión de 4 horas.' },
  imagenUrl: { type: 'string', example: 'https://picsum.photos/seed/rosa/600/600' },
};

const cita = {
  nombre: { type: 'string', example: 'Laura Gómez' },
  telefono: { type: 'string', example: '3001234567' },
  correo: { type: 'string', example: 'laura@correo.com' },
  estilo: { type: 'string', example: 'Fine Line' },
  zona: { type: 'string', example: 'Muñeca' },
  tamano: { type: 'string', example: 'Pequeño' },
  descripcion: { type: 'string', example: 'Golondrina minimalista con iniciales' },
  fechaPreferida: { type: 'string', format: 'date', example: '2027-01-15' },
};

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'FALC Studio API',
      version: '2.0.0',
      description:
        'API REST del estudio de tatuajes FALC Studio: inventario de insumos con alertas, galería pública, agenda de citas y reportes.\n\n' +
        '**Cómo probar:** ejecute `POST /api/auth/login` con `admin / falc2026`, copie el `token` y péguelo en el botón **Authorize**.',
    },
    servers: [{ url: config.PUBLIC_URL, description: config.ENTORNO === 'production' ? 'Producción' : 'Servidor local' }],
    tags: [
      { name: 'Autenticación', description: 'Inicio y cierre de sesión con JWT' },
      { name: 'Inventario', description: 'Productos, movimientos de stock y alertas (privado)' },
      { name: 'Galería', description: 'Trabajos publicados (consulta pública)' },
      { name: 'Citas', description: 'Solicitudes de cita de los clientes' },
      { name: 'Reportes', description: 'Indicadores y exportación' },
    ],
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        Sesion: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            expiraEnHoras: { type: 'integer', example: 8 },
            usuario: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                usuario: { type: 'string' },
                nombre: { type: 'string' },
                rol: { type: 'string', enum: ['admin', 'artista'] },
              },
            },
          },
        },
        Producto: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            ...producto,
            creadoEn: { type: 'string' },
            actualizadoEn: { type: 'string' },
          },
        },
        ProductoEntrada: { type: 'object', required: ['nombre', 'categoria', 'stock', 'stockMinimo'], properties: producto },
        Movimiento: {
          type: 'object',
          required: ['tipo', 'cantidad'],
          properties: {
            tipo: { type: 'string', enum: ['entrada', 'salida'] },
            cantidad: { type: 'integer', minimum: 1, example: 2 },
            nota: { type: 'string', example: 'Sesión de tatuaje cliente #45' },
          },
        },
        MovimientoDetalle: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            productoId: { type: 'integer' },
            producto: { type: 'string' },
            tipo: { type: 'string', enum: ['entrada', 'salida'] },
            cantidad: { type: 'integer' },
            nota: { type: 'string' },
            fecha: { type: 'string' },
            usuario: { type: 'string' },
          },
        },
        Trabajo: { type: 'object', properties: { id: { type: 'integer', example: 1 }, ...trabajo, creadoEn: { type: 'string' } } },
        TrabajoEntrada: { type: 'object', required: ['titulo', 'estilo', 'imagenUrl'], properties: trabajo },
        Cita: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            ...cita,
            estado: { type: 'string', enum: ['pendiente', 'confirmada', 'realizada', 'cancelada'] },
            creadoEn: { type: 'string' },
          },
        },
        CitaEntrada: { type: 'object', required: ['nombre', 'telefono', 'descripcion', 'fechaPreferida'], properties: cita },
        Resumen: {
          type: 'object',
          properties: {
            totalProductos: { type: 'integer' },
            unidades: { type: 'integer' },
            valorInventario: { type: 'number' },
            stockBajo: { type: 'integer' },
            porVencer: { type: 'integer' },
            citasPendientes: { type: 'integer' },
            trabajosPublicados: { type: 'integer' },
            consumoPorCategoria: { type: 'array', items: { type: 'object' } },
            stockPorCategoria: { type: 'array', items: { type: 'object' } },
            movimientosRecientes: { type: 'array', items: { $ref: '#/components/schemas/MovimientoDetalle' } },
          },
        },
        Error: {
          type: 'object',
          properties: { mensaje: { type: 'string' }, errores: { type: 'array', items: { type: 'string' } } },
        },
      },
    },
  },
  apis: [path.join(__dirname, 'routes', '*.js')],
};

module.exports = swaggerJsdoc(options);
