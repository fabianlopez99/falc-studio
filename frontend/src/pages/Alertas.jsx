import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerAlertas } from '../api/servicios';
import { useInventario } from '../context/InventarioContext';

export default function Alertas() {
  const { productos } = useInventario();
  const [alertas, setAlertas] = useState({ stockBajo: [], porVencer: [] });
  const [error, setError] = useState(null);

  // Se vuelve a consultar cuando cambia el inventario (p. ej., tras un movimiento)
  useEffect(() => {
    obtenerAlertas().then(setAlertas).catch((e) => setError(e.message));
  }, [productos]);

  const Lista = ({ items, vacio, detalle }) =>
    items.length === 0 ? (
      <p className="exito">{vacio}</p>
    ) : (
      <ul className="alertas">
        {items.map((p) => (
          <li key={p.id}>
            <Link to={`/admin/inventario/${p.id}`}>{p.nombre}</Link> — {detalle(p)}
          </li>
        ))}
      </ul>
    );

  return (
    <section>
      <h1>Alertas de inventario</h1>
      {error && <p className="error">{error}</p>}
      <h2>Stock bajo</h2>
      <Lista items={alertas.stockBajo} vacio="Ningún producto bajo el mínimo." detalle={(p) => `quedan ${p.stock} (mínimo ${p.stockMinimo})`} />
      <h2>Próximos a vencer (30 días)</h2>
      <Lista items={alertas.porVencer} vacio="Ningún producto próximo a vencer." detalle={(p) => `vence el ${p.vencimiento}`} />
    </section>
  );
}
