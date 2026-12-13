/**
 * Validador sencillo y reutilizable. Cada regla agrega un mensaje al arreglo de errores
 * y devuelve el valor ya normalizado (recortado, convertido a número, etc.).
 */
const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function crearValidador(datos = {}) {
  const errores = [];
  const vacio = (v) => v === undefined || v === null || String(v).trim() === '';

  return {
    errores,
    texto(campo, etiqueta, { requerido = false, max = 255, min = 0 } = {}) {
      const v = datos[campo];
      if (vacio(v)) {
        if (requerido) errores.push(`${etiqueta} es obligatorio`);
        return '';
      }
      const t = String(v).trim();
      if (t.length < min) errores.push(`${etiqueta} debe tener al menos ${min} caracteres`);
      if (t.length > max) errores.push(`${etiqueta} admite máximo ${max} caracteres`);
      return t;
    },
    entero(campo, etiqueta, { requerido = true, min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
      const v = datos[campo];
      if (vacio(v)) {
        if (requerido) errores.push(`${etiqueta} es obligatorio`);
        return null;
      }
      const n = Number(v);
      if (!Number.isInteger(n) || n < min || n > max) {
        errores.push(`${etiqueta} debe ser un número entero entre ${min} y ${max === Number.MAX_SAFE_INTEGER ? '∞' : max}`);
        return null;
      }
      return n;
    },
    numero(campo, etiqueta, { requerido = false, min = 0 } = {}) {
      const v = datos[campo];
      if (vacio(v)) {
        if (requerido) errores.push(`${etiqueta} es obligatorio`);
        return 0;
      }
      const n = Number(v);
      if (!Number.isFinite(n) || n < min) {
        errores.push(`${etiqueta} debe ser un número mayor o igual a ${min}`);
        return 0;
      }
      return n;
    },
    fecha(campo, etiqueta, { requerido = false, futura = false } = {}) {
      const v = datos[campo];
      if (vacio(v)) {
        if (requerido) errores.push(`${etiqueta} es obligatoria`);
        return null;
      }
      const t = String(v).trim();
      const fecha = new Date(`${t}T00:00:00`);
      if (!FECHA_ISO.test(t) || Number.isNaN(fecha.getTime())) {
        errores.push(`${etiqueta} debe tener el formato AAAA-MM-DD`);
        return null;
      }
      if (futura) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        if (fecha < hoy) errores.push(`${etiqueta} no puede ser una fecha pasada`);
      }
      return t;
    },
    correo(campo, etiqueta, { requerido = false } = {}) {
      const t = this.texto(campo, etiqueta, { requerido, max: 120 });
      if (t && !CORREO.test(t)) errores.push(`${etiqueta} no es válido`);
      return t;
    },
    opcion(campo, etiqueta, opciones, { requerido = true, porDefecto = null } = {}) {
      const v = datos[campo];
      if (vacio(v)) {
        if (requerido) errores.push(`${etiqueta} es obligatorio`);
        return porDefecto;
      }
      if (!opciones.includes(v)) {
        errores.push(`${etiqueta} debe ser uno de: ${opciones.join(', ')}`);
        return porDefecto;
      }
      return v;
    },
    url(campo, etiqueta, { requerido = false } = {}) {
      const t = this.texto(campo, etiqueta, { requerido, max: 500 });
      if (t && !/^https?:\/\/\S+$/i.test(t)) errores.push(`${etiqueta} debe ser una URL que empiece por http:// o https://`);
      return t;
    },
  };
}

module.exports = { crearValidador };
