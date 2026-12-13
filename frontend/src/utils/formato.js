const moneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

export const formatearMoneda = (valor) => moneda.format(Number(valor) || 0);

/** "2026-12-24" → "24 dic 2026" */
export function formatearFecha(fecha) {
  if (!fecha) return '—';
  const d = new Date(fecha.length === 10 ? `${fecha}T00:00:00` : fecha.replace(' ', 'T') + (fecha.includes('Z') ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Fecha y hora para movimientos ("13 dic 2026, 2:30 p. m.") */
export function formatearFechaHora(fecha) {
  if (!fecha) return '—';
  const d = new Date(fecha.replace(' ', 'T') + (fecha.includes('Z') ? '' : 'Z'));
  if (Number.isNaN(d.getTime())) return fecha;
  return d.toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

/** Días que faltan para una fecha AAAA-MM-DD (negativo si ya pasó) */
export function diasHasta(fecha) {
  if (!fecha) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${fecha}T00:00:00`) - hoy) / 86400000);
}

export const hoyIso = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

/** "pendiente" → "Pendiente" */
export const capitalizar = (t = '') => (t ? t[0].toUpperCase() + t.slice(1) : t);
