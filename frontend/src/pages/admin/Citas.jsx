import { useCallback, useEffect, useState } from 'react';
import { cambiarEstadoCita, obtenerCitas } from '../../api/servicios';
import { useNotificar } from '../../context/NotificacionesContext';
import { Cargando, Insignia, MensajeError, Vacio } from '../../components/Estados';
import { capitalizar, diasHasta, formatearFecha } from '../../utils/formato';

const ESTADOS = ['pendiente', 'confirmada', 'realizada', 'cancelada'];
const TIPO_INSIGNIA = { pendiente: 'info', confirmada: 'ok', realizada: 'neutro', cancelada: 'peligro' };

/** Gestión de las solicitudes de cita que llegan desde el formulario público */
export default function Citas() {
  const notificar = useNotificar();
  const [filtro, setFiltro] = useState('');
  const [citas, setCitas] = useState(null);
  const [error, setError] = useState(null);

  const cargar = useCallback(() => {
    setError(null);
    obtenerCitas(filtro).then(setCitas).catch((e) => setError(e.message));
  }, [filtro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiarEstado = async (cita, estado) => {
    try {
      const actualizada = await cambiarEstadoCita(cita.id, estado);
      setCitas((lista) => lista.map((c) => (c.id === cita.id ? actualizada : c)).filter((c) => !filtro || c.estado === filtro));
      notificar(`Cita de ${cita.nombre}: ${estado}`);
    } catch (err) {
      notificar(err.message, 'error');
    }
  };

  return (
    <section>
      <div className="titulo-seccion">
        <h1>Solicitudes de cita</h1>
        <div className="filtros">
          {['', ...ESTADOS].map((e) => (
            <button key={e || 'todas'} className={filtro === e ? 'chip activo' : 'chip'} onClick={() => setFiltro(e)}>
              {e ? capitalizar(e) : 'Todas'}
            </button>
          ))}
        </div>
      </div>

      <MensajeError texto={error} alReintentar={cargar} />
      {!citas && !error && <Cargando />}
      {citas && citas.length === 0 && <Vacio texto="No hay citas con este filtro." />}

      <div className="lista-citas">
        {citas?.map((c) => {
          const dias = diasHasta(c.fechaPreferida);
          return (
            <article key={c.id} className="panel cita">
              <div className="cita-cabecera">
                <div>
                  <h3>{c.nombre}</h3>
                  <p className="ayuda">Solicitud n.º {c.id} · {c.telefono}{c.correo && ` · ${c.correo}`}</p>
                </div>
                <Insignia tipo={TIPO_INSIGNIA[c.estado]}>{capitalizar(c.estado)}</Insignia>
              </div>
              <p className="cita-idea">“{c.descripcion}”</p>
              <p className="cita-datos">
                <span>📅 {formatearFecha(c.fechaPreferida)} {c.estado === 'pendiente' && dias >= 0 && dias <= 7 && <Insignia tipo="alerta">en {dias} días</Insignia>}</span>
                {c.estilo && <span>🎨 {c.estilo}</span>}
                {c.zona && <span>📍 {c.zona}</span>}
                {c.tamano && <span>📏 {c.tamano}</span>}
              </p>
              <div className="acciones">
                <a className="boton boton-mini boton-secundario" href={`https://wa.me/57${c.telefono.replace(/\D/g, '').slice(-10)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <label className="en-linea">
                  Estado:
                  <select value={c.estado} onChange={(e) => cambiarEstado(c, e.target.value)}>
                    {ESTADOS.map((e) => <option key={e} value={e}>{capitalizar(e)}</option>)}
                  </select>
                </label>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
