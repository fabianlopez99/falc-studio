import { useEffect, useState } from 'react';
import { obtenerGaleria } from '../api/servicios';

const ESTILOS = ['Todos', 'Black & Grey', 'Fine Line', 'Tradicional'];

export default function Galeria() {
  const [trabajos, setTrabajos] = useState([]);
  const [estilo, setEstilo] = useState('Todos');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Se ejecuta al montar el componente y cada vez que cambia el estilo
  useEffect(() => {
    let activo = true;
    setCargando(true);
    obtenerGaleria(estilo === 'Todos' ? null : estilo)
      .then((datos) => activo && setTrabajos(datos))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false; // limpieza: evita actualizar un componente desmontado
    };
  }, [estilo]);

  return (
    <section>
      <h1>Galería de trabajos</h1>
      <div className="filtros">
        {ESTILOS.map((e) => (
          <button key={e} className={e === estilo ? 'chip activo' : 'chip'} onClick={() => setEstilo(e)}>
            {e}
          </button>
        ))}
      </div>

      {cargando && <p>Cargando trabajos…</p>}
      {error && <p className="error">{error}</p>}

      <div className="galeria">
        {trabajos.map((t) => (
          <figure key={t.id} className="tarjeta">
            <img src={t.imagenUrl} alt={t.titulo} loading="lazy" />
            <figcaption>
              <strong>{t.titulo}</strong>
              <span>{t.estilo} · {t.artista}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {!cargando && !error && trabajos.length === 0 && <p>No hay trabajos en este estilo.</p>}
    </section>
  );
}
