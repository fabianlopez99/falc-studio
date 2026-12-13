const { test } = require('node:test');
const assert = require('node:assert/strict');
const { crearHash, verificarHash, firmarToken, verificarToken } = require('../src/utils/seguridad');
const { crearValidador } = require('../src/utils/validacion');

test('las contraseñas se guardan cifradas y se verifican correctamente', () => {
  const hash = crearHash('falc2026');
  assert.notEqual(hash, 'falc2026');
  assert.ok(verificarHash('falc2026', hash));
  assert.equal(verificarHash('otra', hash), false);
  assert.notEqual(crearHash('falc2026'), hash, 'cada hash usa una sal distinta');
});

test('un token JWT válido se verifica y conserva sus datos', () => {
  const token = firmarToken({ sub: 1, rol: 'admin' }, 'secreto', 1);
  const carga = verificarToken(token, 'secreto');
  assert.equal(carga.sub, 1);
  assert.equal(carga.rol, 'admin');
});

test('un token alterado o firmado con otro secreto se rechaza', () => {
  const token = firmarToken({ sub: 1, rol: 'artista' }, 'secreto', 1);
  const [h, , f] = token.split('.');
  const cuerpoFalso = Buffer.from(JSON.stringify({ sub: 1, rol: 'admin', exp: 9999999999 })).toString('base64url');
  assert.equal(verificarToken(`${h}.${cuerpoFalso}.${f}`, 'secreto'), null);
  assert.equal(verificarToken(token, 'otro-secreto'), null);
  assert.equal(verificarToken('no-es-un-token', 'secreto'), null);
});

test('un token expirado se rechaza', () => {
  const token = firmarToken({ sub: 1 }, 'secreto', -1);
  assert.equal(verificarToken(token, 'secreto'), null);
});

test('el validador reporta errores de campos obligatorios y formatos', () => {
  const v = crearValidador({ nombre: '  ', stock: -2, vencimiento: '2026-13-45', correo: 'malo' });
  v.texto('nombre', 'El nombre', { requerido: true });
  v.entero('stock', 'El stock', { min: 0 });
  v.fecha('vencimiento', 'La fecha');
  v.correo('correo', 'El correo');
  assert.equal(v.errores.length, 4);
});
