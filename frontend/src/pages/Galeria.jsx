import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerEstilos, obtenerGaleria } from '../api/servicios';
import Modal from '../components/Modal';
import { Cargando, MensajeError, Vacio } from '../components/Estados';

export default function Galeria() {
  const [trabajos, setTrabajos] = useState([]);
  const [estilos, setEstilos] = useState([]);
  const [estilo, setEstilo] = useState('Todos');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [seleccionado, setSeleccionado] = useState(null);
  const [intento, setIntento] = useState(0);

  // Los filtros se construyen con los estilos que existen en la base de datos
  useEffect(() => {
    obtenerEstilos().then(setEstilos).catch(() => setEstilos([]));
  }, []);

  // Se ejecuta al montar el componente y cada vez que cambia el estilo
  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError(null);
    obtenerGaleria(estilo === 'Todos' ? null : estilo)
      .then((datos) => activo && setTrabajos(datos))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false; // limpieza: evita actualizar un componente desmontado
    };
  }, [estilo, intento]);

  const total = estilos.reduce((s, e) => s + e.total, 0);

  return (
    <section>
      <h1>Galería de trabajos</h1>
      <p className="subtitulo">Haz clic en un trabajo para verlo en grande.</p>
      <div className="filtros">
        <button className={estilo === 'Todos' ? 'chip activo' : 'chip'} onClick={() => setEstilo('Todos')}>
          Todos <small>{total}</small>
        </button>
        {estilos.map((e) => (
          <button key={e.estilo} className={e.estilo === estilo ? 'chip activo' : 'chip'} onClick={() => setEstilo(e.estilo)}>
            {e.estilo} <small>{e.total}</small>
          </button>
        ))}
      </div>

      {cargando && <Cargando texto="Cargando trabajos…" />}
      <MensajeError texto={error} alReintentar={() => setIntento((n) => n + 1)} />

      {!cargando && !error && (
        <div className="galeria">
          {trabajos.map((t) => (
            <figure key={t.id} className="tarjeta clicable" onClick={() => setSeleccionado(t)} tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSeleccionado(t)}>
              <img src={t.imagenUrl} alt={t.titulo} loading="lazy" />
              <figcaption>
                <strong>{t.titulo}</strong>
                <span>{t.estilo} · {t.artista || 'FALC Studio'}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {!cargando && !error && trabajos.length === 0 && <Vacio texto="No hay trabajos en este estilo." />}

      <Modal titulo={seleccionado?.titulo || ''} abierto={Boolean(seleccionado)} alCerrar={() => setSeleccionado(null)} ancho={720}>
        {seleccionado && (
          <div className="detalle-trabajo">
            <img src={seleccionado.imagenUrl.replace('/600/600', '/900/900')} alt={seleccionado.titulo} />
            <p><b>{seleccionado.estilo}</b> · {seleccionado.artista || 'FALC Studio'}</p>
            {seleccionado.descripcion && <p>{seleccionado.descripcion}</p>}
            <Link to="/agendar" state={{ estilo: seleccionado.estilo }} className="boton">Quiero algo similar</Link>
          </div>
        )}
      </Modal>
    </section>
  );
}
