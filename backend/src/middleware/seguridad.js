/** Cabeceras HTTP de seguridad básicas (similar a lo que hace el paquete helmet) */
function cabecerasSeguridad(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.removeHeader('X-Powered-By');
  next();
}

/**
 * Limita los intentos de inicio de sesión por dirección IP para frenar ataques de fuerza bruta.
 * Por defecto: 5 intentos fallidos cada 15 minutos.
 */
function crearLimitador({ maximo = 5, ventanaMs = 15 * 60 * 1000 } = {}) {
  const intentos = new Map(); // ip -> { cuenta, desde }

  const limitador = (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'desconocida';
    const ahora = Date.now();
    const registro = intentos.get(ip);
    if (registro && ahora - registro.desde > ventanaMs) intentos.delete(ip);
    const actual = intentos.get(ip);
    if (actual && actual.cuenta >= maximo) {
      const minutos = Math.ceil((ventanaMs - (ahora - actual.desde)) / 60000);
      return res.status(429).json({ mensaje: `Demasiados intentos fallidos. Intente de nuevo en ${minutos} minuto(s).` });
    }
    req.registrarFallo = () => {
      const r = intentos.get(ip) || { cuenta: 0, desde: ahora };
      r.cuenta += 1;
      intentos.set(ip, r);
    };
    req.limpiarIntentos = () => intentos.delete(ip);
    next();
  };
  limitador.reiniciar = () => intentos.clear();
  return limitador;
}

/** Registro de cada petición en consola: método, ruta, estado y tiempo de respuesta */
function registroPeticiones(req, res, next) {
  const inicio = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - inicio) / 1e6;
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms.toFixed(1)} ms)`);
  });
  next();
}

module.exports = { cabecerasSeguridad, crearLimitador, registroPeticiones };
