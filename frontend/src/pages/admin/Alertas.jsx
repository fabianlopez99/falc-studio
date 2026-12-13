import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerAlertas } from '../../api/servicios';
import { useInventario } from '../../context/InventarioContext';
import { Cargando, Insignia, MensajeError } from '../../components/Estados';
import { diasHasta, formatearFecha } from '../../utils/formato';

export default function Alertas() {
  const { productos } = useInventario();
  const [dias, setDias] = useState(30);
  const [alertas, setAlertas] = useState(null);
  const [error, setError] = useState(null);

  // Se vuelve a consultar cuando cambia el inventario (p. ej., tras un movimiento) o el rango de días
  useEffect(() => {
    setError(null);
    obtenerAlertas(dias).then(setAlertas).catch((e) => setError(e.message));
  }, [productos, dias]);

  if (error) return <MensajeError texto={error} />;
  if (!alertas) return <Cargando texto="Revisando inventario…" />;

  return (
    <section>
      <div className="titulo-seccion">
        <h1>Alertas de inventario</h1>
        <label className="en-linea">
          Avisar vencimientos con
          <select value={dias} onChange={(e) => setDias(Number(e.target.value))}>
            {[15, 30, 60, 90].map((d) => <option key={d} value={d}>{d} días</option>)}
          </select>
          de anticipación
        </label>
      </div>

      <div className="rejilla-2">
        <article className="panel">
          <h2>Stock bajo <Insignia tipo={alertas.stockBajo.length ? 'alerta' : 'ok'}>{alertas.stockBajo.length}</Insignia></h2>
          {alertas.stockBajo.length === 0 ? (
            <p className="exito">Ningún producto bajo el mínimo.</p>
          ) : (
            <ul className="lista-alertas">
              {alertas.stockBajo.map((p) => (
                <li key={p.id}>
                  <Link to={`/admin/inventario/${p.id}`}>{p.nombre}</Link>
                  <span>quedan <b>{p.stock}</b> (mínimo {p.stockMinimo}) · pedir al menos {Math.max(1, p.stockMinimo * 2 - p.stock)}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="panel">
          <h2>Próximos a vencer ({dias} días) <Insignia tipo={alertas.porVencer.length ? 'alerta' : 'ok'}>{alertas.porVencer.length}</Insignia></h2>
          {alertas.porVencer.length === 0 ? (
            <p className="exito">Ningún producto próximo a vencer.</p>
          ) : (
            <ul className="lista-alertas">
              {alertas.porVencer.map((p) => {
                const d = diasHasta(p.vencimiento);
                return (
                  <li key={p.id}>
                    <Link to={`/admin/inventario/${p.id}`}>{p.nombre}</Link>
                    <span>lote {p.lote || '—'} · vence el {formatearFecha(p.vencimiento)}{' '}
                      <Insignia tipo={d < 0 ? 'peligro' : 'alerta'}>{d < 0 ? 'vencido' : `en ${d} días`}</Insignia>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}
