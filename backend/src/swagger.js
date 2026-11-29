const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'FALC Studio API',
      version: '1.0.0',
      description:
        'API REST para la gestión del inventario de insumos y la galería pública del estudio de tatuajes FALC Studio.',
    },
    servers: [{ url: 'http://localhost:4000', description: 'Servidor local' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer' },
      },
      schemas: {
        Producto: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            nombre: { type: 'string', example: 'Tinta negra 30 ml' },
            categoria: { type: 'string', example: 'Tintas' },
            proveedor: { type: 'string', example: 'Dynamic Colors' },
            lote: { type: 'string', example: 'L-2026-08' },
            vencimiento: { type: 'string', format: 'date', example: '2027-03-01' },
            stock: { type: 'integer', example: 12 },
            stockMinimo: { type: 'integer', example: 5 },
          },
        },
        ProductoEntrada: {
          type: 'object',
          required: ['nombre', 'categoria', 'stock', 'stockMinimo'],
          properties: {
            nombre: { type: 'string' },
            categoria: { type: 'string' },
            proveedor: { type: 'string' },
            lote: { type: 'string' },
            vencimiento: { type: 'string', format: 'date' },
            stock: { type: 'integer', minimum: 0 },
            stockMinimo: { type: 'integer', minimum: 0 },
          },
        },
        Movimiento: {
          type: 'object',
          required: ['tipo', 'cantidad'],
          properties: {
            tipo: { type: 'string', enum: ['entrada', 'salida'] },
            cantidad: { type: 'integer', minimum: 1, example: 2 },
            nota: { type: 'string', example: 'Sesión de tatuaje cliente #45' },
          },
        },
        Trabajo: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            titulo: { type: 'string', example: 'Rosa en black & grey' },
            estilo: { type: 'string', example: 'Black & Grey' },
            artista: { type: 'string', example: 'Fabián' },
            imagenUrl: { type: 'string', example: 'https://picsum.photos/seed/rosa/600/600' },
          },
        },
        Error: {
          type: 'object',
          properties: { mensaje: { type: 'string' } },
        },
      },
    },
  },
  apis: [path.join(__dirname, 'routes', '*.js')],
};

module.exports = swaggerJsdoc(options);
