import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { solicitarCita } from '../api/servicios';
import { formatearFecha, hoyIso } from '../utils/formato';

const ESTILOS = ['Fine Line', 'Black & Grey', 'Realismo', 'Tradicional', 'Geométrico', 'Otro / no sé'];
const TAMANOS = ['Pequeño (menos de 5 cm)', 'Mediano (5 a 15 cm)', 'Grande (más de 15 cm)'];

function validar(f) {
  const e = {};
  if (f.nombre.trim().length < 3) e.nombre = 'Escribe tu nombre completo';
  if (!/^[0-9+\s-]{7,20}$/.test(f.telefono.trim())) e.telefono = 'Teléfono de 7 a 20 dígitos';
  if (f.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.correo)) e.correo = 'Correo no válido';
  if (f.descripcion.trim().length < 10) e.descripcion = 'Cuéntanos tu idea (mínimo 10 caracteres)';
  if (!f.fechaPreferida) e.fechaPreferida = 'Elige una fecha';
  else if (f.fechaPreferida < hoyIso()) e.fechaPreferida = 'La fecha no puede ser pasada';
  return e;
}

/** Formulario público para que los clientes soliciten una cita */
export default function AgendarCita() {
  const location = useLocation();
  const inicial = {
    nombre: '', telefono: '', correo: '', estilo: location.state?.estilo || '', zona: '',
    tamano: '', descripcion: '', fechaPreferida: '',
  };
  const [form, setForm] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmada, setConfirmada] = useState(null);

  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrores({ ...errores, [e.target.name]: undefined });
  };

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validar(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;
    setEnviando(true);
    setErrorApi(null);
    try {
      setConfirmada(await solicitarCita(form));
    } catch (err) {
      setErrorApi(err.errores?.length ? err.errores.join('. ') : err.message);
    } finally {
      setEnviando(false);
    }
  };

  if (confirmada) {
    return (
      <section className="panel angosto centrado">
        <span className="icono-grande" aria-hidden="true">✅</span>
        <h1>¡Solicitud recibida!</h1>
        <p>Gracias, <b>{confirmada.nombre}</b>. Registramos tu solicitud n.º <b>{confirmada.id}</b> para el <b>{formatearFecha(confirmada.fechaPreferida)}</b>.</p>
        <p className="ayuda">Te contactaremos al {confirmada.telefono} para confirmar el horario y el valor.</p>
        <div className="acciones">
          <button className="btn-secundario" onClick={() => { setConfirmada(null); setForm(inicial); }}>Enviar otra</button>
          <Link to="/galeria" className="boton">Ver la galería</Link>
        </div>
      </section>
    );
  }

  const error = (campo) => errores[campo] && <small className="error">{errores[campo]}</small>;

  return (
    <section className="panel formulario-cita">
      <h1>Agenda tu cita</h1>
      <p className="subtitulo">Cuéntanos tu idea y te contactaremos para confirmar fecha y precio. Los campos con * son obligatorios.</p>
      <form onSubmit={enviar} className="formulario" noValidate>
        <div className="rejilla-2">
          <label>Nombre completo *<input name="nombre" value={form.nombre} onChange={cambiar} autoComplete="name" />{error('nombre')}</label>
          <label>Teléfono / WhatsApp *<input name="telefono" value={form.telefono} onChange={cambiar} inputMode="tel" autoComplete="tel" />{error('telefono')}</label>
          <label>Correo electrónico<input name="correo" type="email" value={form.correo} onChange={cambiar} autoComplete="email" />{error('correo')}</label>
          <label>Fecha preferida *<input name="fechaPreferida" type="date" min={hoyIso()} value={form.fechaPreferida} onChange={cambiar} />{error('fechaPreferida')}</label>
          <label>Estilo
            <select name="estilo" value={form.estilo} onChange={cambiar}>
              <option value="">Selecciona…</option>
              {ESTILOS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </label>
          <label>Tamaño aproximado
            <select name="tamano" value={form.tamano} onChange={cambiar}>
              <option value="">Selecciona…</option>
              {TAMANOS.map((t) => <option key={t} value={t.split(' (')[0]}>{t}</option>)}
            </select>
          </label>
          <label>Zona del cuerpo<input name="zona" value={form.zona} onChange={cambiar} placeholder="Antebrazo, espalda, muñeca…" /></label>
        </div>
        <label>Describe tu idea *
          <textarea name="descripcion" rows={4} maxLength={500} value={form.descripcion} onChange={cambiar}
            placeholder="Por ejemplo: una golondrina en línea fina con las iniciales de mi mamá" />
          <small className="ayuda">{form.descripcion.length}/500</small>
          {error('descripcion')}
        </label>
        {errorApi && <p className="error">{errorApi}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Enviando…' : 'Solicitar cita'}</button>
      </form>
    </section>
  );
}
