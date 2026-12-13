/**
 * Pruebas de integración de la API: levantan el servidor con una base de datos en memoria
 * y hacen peticiones HTTP reales con fetch. Ejecutar con: npm test
 */
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'secreto-de-pruebas';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { conectar, cerrar } = require('../src/data/db');
const app = require('../src/app');

let servidor;
let base;
let tokenAdmin;
let tokenArtista;

const pedir = async (metodo, ruta, { token, cuerpo } = {}) => {
  const respuesta = await fetch(`${base}${ruta}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await respuesta.text();
  let datos = null;
  try {
    datos = texto ? JSON.parse(texto) : null;
  } catch {
    datos = texto;
  }
  return { status: respuesta.status, datos, headers: respuesta.headers };
};

const iniciarSesion = async (usuario, contrasena) => (await pedir('POST', '/api/auth/login', { cuerpo: { usuario, contrasena } })).datos.token;

const fechaFutura = (dias) => new Date(Date.now() + dias * 86400000).toISOString().slice(0, 10);

before(async () => {
  conectar(':memory:');
  await new Promise((resolver) => {
    servidor = app.listen(0, resolver);
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
  tokenAdmin = await iniciarSesion('admin', 'falc2026');
  tokenArtista = await iniciarSesion('artista', 'tinta2026');
});

after(() => {
  servidor.close();
  cerrar();
});

test('GET /api/salud responde ok', async () => {
  const r = await pedir('GET', '/api/salud');
  assert.equal(r.status, 200);
  assert.equal(r.datos.estado, 'ok');
});

test('el login con credenciales incorrectas devuelve 401', async () => {
  const r = await pedir('POST', '/api/auth/login', { cuerpo: { usuario: 'admin', contrasena: 'mala' } });
  assert.equal(r.status, 401);
});

test('el login correcto devuelve token y rol', async () => {
  const r = await pedir('POST', '/api/auth/login', { cuerpo: { usuario: 'admin', contrasena: 'falc2026' } });
  assert.equal(r.status, 200);
  assert.ok(r.datos.token.split('.').length === 3);
  assert.equal(r.datos.usuario.rol, 'admin');
  assert.equal(r.datos.usuario.hash, undefined, 'nunca se expone el hash de la contraseña');
});

test('el inventario requiere autenticación', async () => {
  assert.equal((await pedir('GET', '/api/productos')).status, 401);
  assert.equal((await pedir('GET', '/api/productos', { token: 'token-falso' })).status, 401);
});

test('GET /api/productos lista, busca y filtra', async () => {
  const todos = await pedir('GET', '/api/productos', { token: tokenAdmin });
  assert.equal(todos.status, 200);
  assert.ok(todos.datos.length >= 8);
  const busqueda = await pedir('GET', '/api/productos?q=tinta', { token: tokenAdmin });
  assert.ok(busqueda.datos.every((p) => /tinta/i.test(`${p.nombre} ${p.categoria}`)));
  const categoria = await pedir('GET', `/api/productos?categoria=${encodeURIComponent('Bioseguridad')}`, { token: tokenAdmin });
  assert.ok(categoria.datos.length > 0 && categoria.datos.every((p) => p.categoria === 'Bioseguridad'));
});

test('CRUD completo de un producto (administrador)', async () => {
  const nuevo = { nombre: 'Vaselina 250 g', categoria: 'Higiene', proveedor: 'Dermacare', stock: 4, stockMinimo: 2, precio: 18000, vencimiento: fechaFutura(200) };
  const creado = await pedir('POST', '/api/productos', { token: tokenAdmin, cuerpo: nuevo });
  assert.equal(creado.status, 201);
  assert.equal(creado.datos.nombre, 'Vaselina 250 g');
  const id = creado.datos.id;

  const editado = await pedir('PUT', `/api/productos/${id}`, { token: tokenAdmin, cuerpo: { ...nuevo, stock: 10, precio: 20000 } });
  assert.equal(editado.status, 200);
  assert.equal(editado.datos.stock, 10);
  assert.equal(editado.datos.precio, 20000);

  assert.equal((await pedir('GET', `/api/productos/${id}`, { token: tokenAdmin })).datos.stock, 10);
  assert.equal((await pedir('DELETE', `/api/productos/${id}`, { token: tokenAdmin })).status, 204);
  assert.equal((await pedir('GET', `/api/productos/${id}`, { token: tokenAdmin })).status, 404);
});

test('la validación rechaza un producto inválido con mensajes claros', async () => {
  const r = await pedir('POST', '/api/productos', { token: tokenAdmin, cuerpo: { nombre: '', categoria: 'Tintas', stock: -1, stockMinimo: 'x' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.errores.length >= 3);
});

test('el rol artista no puede crear ni eliminar productos (403)', async () => {
  const crear = await pedir('POST', '/api/productos', { token: tokenArtista, cuerpo: { nombre: 'X', categoria: 'Y', stock: 1, stockMinimo: 1 } });
  assert.equal(crear.status, 403);
  assert.equal((await pedir('DELETE', '/api/productos/1', { token: tokenArtista })).status, 403);
});

test('los movimientos actualizan el stock y quedan en el historial', async () => {
  const antes = (await pedir('GET', '/api/productos/1', { token: tokenArtista })).datos.stock;
  const salida = await pedir('POST', '/api/productos/1/movimientos', { token: tokenArtista, cuerpo: { tipo: 'salida', cantidad: 2, nota: 'Prueba' } });
  assert.equal(salida.status, 201);
  assert.equal(salida.datos.stock, antes - 2);
  const historial = await pedir('GET', '/api/productos/1/movimientos', { token: tokenArtista });
  assert.equal(historial.datos[0].nota, 'Prueba');
  assert.equal(historial.datos[0].usuario, 'Fabián (artista)');
});

test('no se permite una salida mayor al stock disponible', async () => {
  const r = await pedir('POST', '/api/productos/1/movimientos', { token: tokenAdmin, cuerpo: { tipo: 'salida', cantidad: 9999 } });
  assert.equal(r.status, 400);
  assert.match(r.datos.mensaje, /Stock insuficiente/);
});

test('las alertas detectan stock bajo y productos por vencer', async () => {
  const r = await pedir('GET', '/api/alertas?dias=30', { token: tokenAdmin });
  assert.equal(r.status, 200);
  assert.ok(r.datos.stockBajo.some((p) => p.nombre.startsWith('Cartuchos 3RL')));
  assert.ok(r.datos.porVencer.some((p) => p.nombre.startsWith('Guantes')));
});

test('la galería es pública y se puede filtrar por estilo', async () => {
  const r = await pedir('GET', `/api/galeria?estilo=${encodeURIComponent('Fine Line')}`);
  assert.equal(r.status, 200);
  assert.ok(r.datos.length >= 2 && r.datos.every((t) => t.estilo === 'Fine Line'));
  const estilos = await pedir('GET', '/api/galeria/estilos');
  assert.ok(estilos.datos.some((e) => e.estilo === 'Realismo'));
});

test('publicar, editar y eliminar un trabajo de la galería', async () => {
  const trabajo = { titulo: 'Serpiente', estilo: 'Tradicional', artista: 'Fabián', imagenUrl: 'https://picsum.photos/seed/serpiente/600/600' };
  assert.equal((await pedir('POST', '/api/galeria', { cuerpo: trabajo })).status, 401);
  const creado = await pedir('POST', '/api/galeria', { token: tokenArtista, cuerpo: trabajo });
  assert.equal(creado.status, 201);
  const editado = await pedir('PUT', `/api/galeria/${creado.datos.id}`, { token: tokenArtista, cuerpo: { ...trabajo, titulo: 'Serpiente y daga' } });
  assert.equal(editado.datos.titulo, 'Serpiente y daga');
  assert.equal((await pedir('DELETE', `/api/galeria/${creado.datos.id}`, { token: tokenArtista })).status, 403);
  assert.equal((await pedir('DELETE', `/api/galeria/${creado.datos.id}`, { token: tokenAdmin })).status, 204);
});

test('un cliente puede solicitar una cita y el estudio cambia su estado', async () => {
  const solicitud = { nombre: 'Camila Rojas', telefono: '3205551234', correo: 'camila@correo.com', estilo: 'Fine Line', descripcion: 'Una luna pequeña detrás de la oreja', fechaPreferida: fechaFutura(7) };
  const creada = await pedir('POST', '/api/citas', { cuerpo: solicitud });
  assert.equal(creada.status, 201);
  assert.equal(creada.datos.estado, 'pendiente');

  assert.equal((await pedir('GET', '/api/citas')).status, 401, 'la lista de citas es privada');
  const pendientes = await pedir('GET', '/api/citas?estado=pendiente', { token: tokenArtista });
  assert.ok(pendientes.datos.some((c) => c.id === creada.datos.id));

  const confirmada = await pedir('PATCH', `/api/citas/${creada.datos.id}/estado`, { token: tokenArtista, cuerpo: { estado: 'confirmada' } });
  assert.equal(confirmada.datos.estado, 'confirmada');
  const invalida = await pedir('PATCH', `/api/citas/${creada.datos.id}/estado`, { token: tokenArtista, cuerpo: { estado: 'perdida' } });
  assert.equal(invalida.status, 400);
});

test('una cita con fecha pasada o datos incompletos se rechaza', async () => {
  const r = await pedir('POST', '/api/citas', { cuerpo: { nombre: 'Al', telefono: 'abc', descripcion: 'corta', fechaPreferida: '2020-01-01' } });
  assert.equal(r.status, 400);
  assert.ok(r.datos.errores.length >= 3);
});

test('el resumen del panel y el CSV del inventario', async () => {
  const resumen = await pedir('GET', '/api/reportes/resumen', { token: tokenAdmin });
  assert.equal(resumen.status, 200);
  assert.ok(resumen.datos.totalProductos >= 8);
  assert.ok(resumen.datos.valorInventario > 0);
  assert.ok(Array.isArray(resumen.datos.movimientosRecientes));

  const csv = await pedir('GET', '/api/reportes/inventario.csv', { token: tokenAdmin });
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get('content-type'), /text\/csv/);
  assert.match(csv.datos, /Producto;Categoría/);
});

test('cerrar sesión invalida el token', async () => {
  const token = await iniciarSesion('admin', 'falc2026');
  assert.equal((await pedir('GET', '/api/auth/yo', { token })).status, 200);
  assert.equal((await pedir('POST', '/api/auth/logout', { token })).status, 204);
  assert.equal((await pedir('GET', '/api/auth/yo', { token })).status, 401);
});

test('el login se bloquea tras varios intentos fallidos (429)', async () => {
  let ultimo;
  for (let i = 0; i < 6; i += 1) {
    ultimo = await pedir('POST', '/api/auth/login', { cuerpo: { usuario: 'admin', contrasena: `mala-${i}` } });
  }
  assert.equal(ultimo.status, 429);
});
