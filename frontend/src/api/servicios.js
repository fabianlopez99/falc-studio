import cliente from './cliente';

// Autenticación
export const iniciarSesion = (usuario, contrasena) =>
  cliente.post('/auth/login', { usuario, contrasena }).then((r) => r.data);
export const cerrarSesion = () => cliente.post('/auth/logout');

// Inventario
export const obtenerProductos = () => cliente.get('/productos').then((r) => r.data);
export const obtenerProducto = (id) => cliente.get(`/productos/${id}`).then((r) => r.data);
export const crearProducto = (datos) => cliente.post('/productos', datos).then((r) => r.data);
export const actualizarProducto = (id, datos) => cliente.put(`/productos/${id}`, datos).then((r) => r.data);
export const eliminarProducto = (id) => cliente.delete(`/productos/${id}`);
export const registrarMovimiento = (id, movimiento) =>
  cliente.post(`/productos/${id}/movimientos`, movimiento).then((r) => r.data);
export const obtenerAlertas = () => cliente.get('/alertas').then((r) => r.data);

// Galería
export const obtenerGaleria = (estilo) =>
  cliente.get('/galeria', { params: estilo ? { estilo } : {} }).then((r) => r.data);
