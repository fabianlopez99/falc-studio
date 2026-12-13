import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerGaleria } from '../api/servicios';

const SERVICIOS = [
  { icono: '✒️', titulo: 'Diseño personalizado', texto: 'Creamos tu tatuaje desde cero a partir de tu idea, en estilos Fine Line, Black & Grey, Realismo, Tradicional y Geométrico.' },
  { icono: '🧤', titulo: 'Bioseguridad', texto: 'Material desechable, insumos con lote y fecha de vencimiento controlados en nuestro sistema de inventario.' },
  { icono: '📅', titulo: 'Agenda en línea', texto: 'Solicita tu cita desde la web; el estudio la confirma y hace seguimiento desde su panel.' },
];

export default function Inicio() {
  const [destacados, setDestacados] = useState([]);

  useEffect(() => {
    obtenerGaleria().then((t) => setDestacados(t.slice(0, 3))).catch(() => setDestacados([]));
  }, []);

  return (
    <>
      <section className="hero">
        <div>
          <p className="kicker">Estudio de tatuajes · Bogotá</p>
          <h1>Arte en tu piel, con la tranquilidad de un proceso seguro</h1>
          <p className="hero-texto">
            En FALC Studio cada diseño es único y cada insumo está controlado: trabajamos con tintas y agujas
            certificadas, registradas por lote y fecha de vencimiento.
          </p>
          <div className="acciones">
            <Link to="/agendar" className="boton">Agenda tu cita</Link>
            <Link to="/galeria" className="boton boton-secundario">Ver galería</Link>
          </div>
        </div>
      </section>

      <section className="servicios">
        {SERVICIOS.map((s) => (
          <article key={s.titulo} className="panel servicio">
            <span className="icono" aria-hidden="true">{s.icono}</span>
            <h3>{s.titulo}</h3>
            <p>{s.texto}</p>
          </article>
        ))}
      </section>

      {destacados.length > 0 && (
        <section>
          <div className="titulo-seccion">
            <h2>Trabajos recientes</h2>
            <Link to="/galeria">Ver todos →</Link>
          </div>
          <div className="galeria">
            {destacados.map((t) => (
              <figure key={t.id} className="tarjeta">
                <img src={t.imagenUrl} alt={t.titulo} loading="lazy" />
                <figcaption>
                  <strong>{t.titulo}</strong>
                  <span>{t.estilo} · {t.artista}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
