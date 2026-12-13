import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerMovimientos } from '../../api/servicios';
import { useAuth } from '../../context/AuthContext';
import { useInventario } from '../../context/InventarioContext';
import { useNotificar } from '../../context/NotificacionesContext';
import Modal from '../../components/Modal';
import ProductoForm from '../../components/ProductoForm';
import { Cargando, Insignia } from '../../components/Estados';
import { capitalizar, diasHasta, formatearFecha, formatearFechaHora, formatearMoneda } from '../../utils/formato';

export default function DetalleProducto() {
  const { id } = useParams(); // parámetro dinámico de la ruta /admin/inventario/:id
  const navigate = useNavigate();
  const { esAdmin } = useAuth();
  const notificar = useNotificar();
  const { productos, categorias, cargando, moverStock, actualizar } = useInventario();
  const [mov, setMov] = useState({ tipo: 'salida', cantidad: 1, nota: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [historial, setHistorial] = useState([]);
  const [editando, setEditando] = useState(false);

  const producto = productos.find((p) => p.id === Number(id));

  const cargarHistorial = useCallback(() => {
    obtenerMovimientos(id).then(setHistorial).catch(() => setHistorial([]));
  }, [id]);

  useEffect(() => {
    cargarHistorial();
  }, [cargarHistorial]);

  if (cargando) return <Cargando />;
  if (!producto) {
    return (
      <section className="panel angosto centrado">
        <p>El producto no existe o fue eliminado.</p>
        <button onClick={() => navigate('/admin/inventario')}>Volver al inventario</button>
      </section>
    );
  }

  const registrar = async (e) => {
    e.preventDefault();
    setError(null);
    const cantidad = Number(mov.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1) return setError('La cantidad debe ser un entero mayor que 0');
    if (mov.tipo === 'salida' && cantidad > producto.stock) return setError(`Solo hay ${producto.stock} unidades disponibles`);
    setEnviando(true);
    try {
      const actualizado = await moverStock(producto.id, mov.tipo, cantidad, mov.nota);
      notificar(`${mov.tipo === 'entrada' ? 'Entrada' : 'Salida'} de ${cantidad} registrada. Stock: ${actualizado.stock}`);
      if (actualizado.stock <= actualizado.stockMinimo) notificar(`Atención: "${actualizado.nombre}" quedó en stock bajo`, 'alerta');
      setMov({ ...mov, cantidad: 1, nota: '' });
      cargarHistorial();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const guardarEdicion = async (datos) => {
    await actualizar(producto.id, datos);
    notificar('Producto actualizado');
    setEditando(false);
  };

  const dias = diasHasta(producto.vencimiento);
  const porcentaje = Math.min(100, (producto.stock / Math.max(1, producto.stockMinimo * 3)) * 100);

  return (
    <section>
      <Link to="/admin/inventario">← Volver al inventario</Link>
      <div className="titulo-seccion">
        <div>
          <h1>{producto.nombre}</h1>
          <p className="subtitulo">{producto.categoria} · {producto.proveedor || 'Sin proveedor'}</p>
        </div>
        {esAdmin && <button className="btn-secundario" onClick={() => setEditando(true)}>✎ Editar producto</button>}
      </div>

      <div className="rejilla-2">
        <article className="panel">
          <h2>Ficha</h2>
          <ul className="ficha">
            <li><b>Lote:</b> {producto.lote || '—'}</li>
            <li>
              <b>Vencimiento:</b> {formatearFecha(producto.vencimiento)}{' '}
              {dias !== null && dias <= 30 && <Insignia tipo={dias < 0 ? 'peligro' : 'alerta'}>{dias < 0 ? 'Vencido' : `en ${dias} días`}</Insignia>}
            </li>
            <li><b>Precio unitario:</b> {formatearMoneda(producto.precio)}</li>
            <li><b>Valor en stock:</b> {formatearMoneda(producto.stock * producto.precio)}</li>
            <li><b>Stock:</b> {producto.stock} unidades (mínimo {producto.stockMinimo}){' '}
              {producto.stock <= producto.stockMinimo && <Insignia tipo="alerta">Reabastecer</Insignia>}
            </li>
          </ul>
          <div className="medidor" title="Nivel de stock respecto al mínimo">
            <span className={producto.stock <= producto.stockMinimo ? 'medidor-bajo' : ''} style={{ width: `${porcentaje}%` }} />
          </div>
        </article>

        <article className="panel">
          <h2>Registrar movimiento</h2>
          <form onSubmit={registrar} className="formulario">
            <div className="selector-tipo">
              <button type="button" className={mov.tipo === 'salida' ? 'chip activo' : 'chip'} onClick={() => setMov({ ...mov, tipo: 'salida' })}>− Salida (consumo)</button>
              <button type="button" className={mov.tipo === 'entrada' ? 'chip activo' : 'chip'} onClick={() => setMov({ ...mov, tipo: 'entrada' })}>+ Entrada (compra)</button>
            </div>
            <label>Cantidad<input type="number" min="1" value={mov.cantidad} onChange={(e) => setMov({ ...mov, cantidad: e.target.value })} /></label>
            <label>Nota<input placeholder="Ej.: sesión cliente #47" maxLength={200} value={mov.nota} onChange={(e) => setMov({ ...mov, nota: e.target.value })} /></label>
            {error && <p className="error">{error}</p>}
            <button type="submit" disabled={enviando}>{enviando ? 'Registrando…' : 'Registrar'}</button>
          </form>
        </article>
      </div>

      <article className="panel">
        <h2>Historial de movimientos</h2>
        {historial.length === 0 ? (
          <p className="ayuda">Este producto aún no tiene movimientos.</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead><tr><th>Fecha</th><th>Tipo</th><th>Cantidad</th><th>Usuario</th><th>Nota</th></tr></thead>
              <tbody>
                {historial.map((m) => (
                  <tr key={m.id}>
                    <td>{formatearFechaHora(m.fecha)}</td>
                    <td><Insignia tipo={m.tipo === 'entrada' ? 'ok' : 'neutro'}>{capitalizar(m.tipo)}</Insignia></td>
                    <td>{m.tipo === 'entrada' ? '+' : '−'}{m.cantidad}</td>
                    <td>{m.usuario}</td>
                    <td>{m.nota || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <Modal titulo={`Editar: ${producto.nombre}`} abierto={editando} alCerrar={() => setEditando(false)} ancho={680}>
        {editando && <ProductoForm inicial={producto} categorias={categorias} alGuardar={guardarEdicion} alCancelar={() => setEditando(false)} />}
      </Modal>
    </section>
  );
}
