import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useInventario } from '../context/InventarioContext';

export default function DetalleProducto() {
  const { id } = useParams(); // parámetro dinámico de la ruta /admin/inventario/:id
  const navigate = useNavigate();
  const { productos, cargando, moverStock } = useInventario();
  const [mov, setMov] = useState({ tipo: 'salida', cantidad: 1, nota: '' });
  const [error, setError] = useState(null);

  const producto = productos.find((p) => p.id === Number(id));

  if (cargando) return <p>Cargando…</p>;
  if (!producto) {
    return (
      <section>
        <p>El producto no existe.</p>
        <button onClick={() => navigate('/admin/inventario')}>Volver al inventario</button>
      </section>
    );
  }

  const registrar = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await moverStock(producto.id, mov.tipo, mov.cantidad, mov.nota);
      setMov({ ...mov, cantidad: 1, nota: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="panel">
      <Link to="/admin/inventario">← Inventario</Link>
      <h1>{producto.nombre}</h1>
      <ul className="ficha">
        <li><b>Categoría:</b> {producto.categoria}</li>
        <li><b>Proveedor:</b> {producto.proveedor || '—'}</li>
        <li><b>Lote:</b> {producto.lote || '—'}</li>
        <li><b>Vencimiento:</b> {producto.vencimiento || '—'}</li>
        <li><b>Stock actual:</b> {producto.stock} (mínimo {producto.stockMinimo})</li>
      </ul>

      <h2>Registrar movimiento</h2>
      <form onSubmit={registrar} className="formulario rejilla">
        <select value={mov.tipo} onChange={(e) => setMov({ ...mov, tipo: e.target.value })}>
          <option value="salida">Salida (consumo)</option>
          <option value="entrada">Entrada (compra)</option>
        </select>
        <input type="number" min="1" value={mov.cantidad} onChange={(e) => setMov({ ...mov, cantidad: e.target.value })} />
        <input placeholder="Nota (opcional)" value={mov.nota} onChange={(e) => setMov({ ...mov, nota: e.target.value })} />
        <button type="submit">Registrar</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
