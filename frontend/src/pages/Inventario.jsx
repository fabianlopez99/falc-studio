import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInventario } from '../context/InventarioContext';

const VACIO = { nombre: '', categoria: '', proveedor: '', lote: '', vencimiento: '', stock: 0, stockMinimo: 0 };

export default function Inventario() {
  const { productos, cargando, error, agregar, eliminar } = useInventario();
  const [form, setForm] = useState(VACIO);
  const [mensaje, setMensaje] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await agregar({ ...form, stock: Number(form.stock), stockMinimo: Number(form.stockMinimo) });
      setForm(VACIO);
      setMensaje({ tipo: 'ok', texto: 'Producto registrado' });
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const borrar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await eliminar(p.id);
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const filtrados = productos.filter((p) =>
    `${p.nombre} ${p.categoria}`.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <section>
      <h1>Inventario de insumos</h1>

      <form onSubmit={guardar} className="formulario rejilla">
        <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} required />
        <input name="categoria" placeholder="Categoría" value={form.categoria} onChange={cambiar} required />
        <input name="proveedor" placeholder="Proveedor" value={form.proveedor} onChange={cambiar} />
        <input name="lote" placeholder="Lote" value={form.lote} onChange={cambiar} />
        <label>Vencimiento<input name="vencimiento" type="date" value={form.vencimiento} onChange={cambiar} /></label>
        <label>Stock<input name="stock" type="number" min="0" value={form.stock} onChange={cambiar} /></label>
        <label>Stock mínimo<input name="stockMinimo" type="number" min="0" value={form.stockMinimo} onChange={cambiar} /></label>
        <button type="submit">Agregar producto</button>
      </form>
      {mensaje && <p className={mensaje.tipo === 'ok' ? 'exito' : 'error'}>{mensaje.texto}</p>}

      <input className="buscador" placeholder="Buscar por nombre o categoría…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />

      {cargando && <p>Cargando inventario…</p>}
      {error && <p className="error">{error}</p>}

      {!cargando && (
        <table className="tabla">
          <thead>
            <tr>
              <th>Producto</th><th>Categoría</th><th>Lote</th><th>Vence</th><th>Stock</th><th></th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id} className={p.stock <= p.stockMinimo ? 'bajo' : ''}>
                <td><Link to={`/admin/inventario/${p.id}`}>{p.nombre}</Link></td>
                <td>{p.categoria}</td>
                <td>{p.lote || '—'}</td>
                <td>{p.vencimiento || '—'}</td>
                <td>{p.stock} / mín. {p.stockMinimo}</td>
                <td><button className="btn-peligro" onClick={() => borrar(p)}>Eliminar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
