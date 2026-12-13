import cliente from './cliente';

const datos = (r) => r.data;

// Autenticación
export const iniciarSesion = (usuario, contrasena) => cliente.post('/auth/login', { usuario, contrasena }).then(datos);
export const cerrarSesion = () => cliente.post('/auth/logout');
export const obtenerSesion = () => cliente.get('/auth/yo').then(datos);

// Inventario
export const obtenerProductos = (filtros = {}) => cliente.get('/productos', { params: filtros }).then(datos);
export const obtenerCategorias = () => cliente.get('/productos/categorias').then(datos);
export const obtenerProducto = (id) => cliente.get(`/productos/${id}`).then(datos);
export const crearProducto = (producto) => cliente.post('/productos', producto).then(datos);
export const actualizarProducto = (id, producto) => cliente.put(`/productos/${id}`, producto).then(datos);
export const eliminarProducto = (id) => cliente.delete(`/productos/${id}`);
export const obtenerMovimientos = (id) => cliente.get(`/productos/${id}/movimientos`).then(datos);
export const registrarMovimiento = (id, movimiento) => cliente.post(`/productos/${id}/movimientos`, movimiento).then(datos);
export const obtenerAlertas = (dias = 30) => cliente.get('/alertas', { params: { dias } }).then(datos);

// Galería
export const obtenerGaleria = (estilo) => cliente.get('/galeria', { params: estilo ? { estilo } : {} }).then(datos);
export const obtenerEstilos = () => cliente.get('/galeria/estilos').then(datos);
export const publicarTrabajo = (trabajo) => cliente.post('/galeria', trabajo).then(datos);
export const actualizarTrabajo = (id, trabajo) => cliente.put(`/galeria/${id}`, trabajo).then(datos);
export const eliminarTrabajo = (id) => cliente.delete(`/galeria/${id}`);

// Citas
export const solicitarCita = (cita) => cliente.post('/citas', cita).then(datos);
export const obtenerCitas = (estado) => cliente.get('/citas', { params: estado ? { estado } : {} }).then(datos);
export const cambiarEstadoCita = (id, estado) => cliente.patch(`/citas/${id}/estado`, { estado }).then(datos);

// Reportes
export const obtenerResumen = () => cliente.get('/reportes/resumen').then(datos);

/** Descarga el CSV del inventario (con el token) y lo guarda como archivo */
export async function descargarInventarioCsv() {
  const respuesta = await cliente.get('/reportes/inventario.csv', { responseType: 'blob' });
  const url = URL.createObjectURL(respuesta.data);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `inventario-falc-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}
