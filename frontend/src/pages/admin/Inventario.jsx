import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { descargarInventarioCsv } from '../../api/servicios';
import { useAuth } from '../../context/AuthContext';
import { useInventario } from '../../context/InventarioContext';
import { useNotificar } from '../../context/NotificacionesContext';
import Modal, { Confirmar } from '../../components/Modal';
import ProductoForm from '../../components/ProductoForm';
import { Cargando, Insignia, MensajeError, Vacio } from '../../components/Estados';
import { diasHasta, formatearFecha, formatearMoneda } from '../../utils/formato';

const ORDENES = {
  nombre: { texto: 'Nombre', fn: (a, b) => a.nombre.localeCompare(b.nombre, 'es') },
  stock: { texto: 'Stock (menor primero)', fn: (a, b) => a.stock - a.stockMinimo - (b.stock - b.stockMinimo) },
  vencimiento: { texto: 'Vencimiento', fn: (a, b) => (a.vencimiento || '9999').localeCompare(b.vencimiento || '9999') },
  valor: { texto: 'Valor (mayor primero)', fn: (a, b) => b.stock * b.precio - a.stock * a.precio },
};

function estadoProducto(p) {
  if (p.stock === 0) return <Insignia tipo="peligro">Agotado</Insignia>;
  if (p.stock <= p.stockMinimo) return <Insignia tipo="alerta">Stock bajo</Insignia>;
  const dias = diasHasta(p.vencimiento);
  if (dias !== null && dias < 0) return <Insignia tipo="peligro">Vencido</Insignia>;
  if (dias !== null && dias <= 30) return <Insignia tipo="alerta">Vence en {dias} d</Insignia>;
  return <Insignia tipo="ok">OK</Insignia>;
}

export default function Inventario() {
  const { productos, categorias, cargando, error, recargar, agregar, actualizar, eliminar } = useInventario();
  const { esAdmin } = useAuth();
  const notificar = useNotificar();
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');
  const [soloBajo, setSoloBajo] = useState(false);
  const [orden, setOrden] = useState('nombre');
  const [editando, setEditando] = useState(null); // null = cerrado, {} = nuevo, producto = edición
  const [porEliminar, setPorEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  // Filtro y orden en el cliente; useMemo evita recalcular en cada render
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return productos
      .filter((p) => !categoria || p.categoria === categoria)
      .filter((p) => !soloBajo || p.stock <= p.stockMinimo)
      .filter((p) => !texto || `${p.nombre} ${p.categoria} ${p.proveedor} ${p.lote}`.toLowerCase().includes(texto))
      .sort(ORDENES[orden].fn);
  }, [productos, busqueda, categoria, soloBajo, orden]);

  const valorFiltrado = filtrados.reduce((s, p) => s + p.stock * p.precio, 0);

  const guardar = async (datos) => {
    if (editando?.id) {
      await actualizar(editando.id, datos);
      notificar(`"${datos.nombre}" se actualizó`);
    } else {
      await agregar(datos);
      notificar(`"${datos.nombre}" se registró en el inventario`);
    }
    setEditando(null);
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await eliminar(porEliminar.id);
      notificar(`"${porEliminar.nombre}" se eliminó`);
      setPorEliminar(null);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setEliminando(false);
    }
  };

  const exportar = async () => {
    try {
      await descargarInventarioCsv();
      notificar('Inventario exportado a CSV');
    } catch (err) {
      notificar(err.message, 'error');
    }
  };

  return (
    <section>
      <div className="titulo-seccion">
        <h1>Inventario de insumos</h1>
        <div className="acciones">
          <button className="btn-secundario" onClick={exportar}>⬇ Exportar CSV</button>
          {esAdmin && <button onClick={() => setEditando({})}>+ Nuevo producto</button>}
        </div>
      </div>

      <div className="barra-filtros">
        <input placeholder="Buscar por nombre, categoría, proveedor o lote…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar" />
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {categorias.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={orden} onChange={(e) => setOrden(e.target.value)} aria-label="Ordenar">
          {Object.entries(ORDENES).map(([k, o]) => <option key={k} value={k}>Ordenar: {o.texto}</option>)}
        </select>
        <label className="check"><input type="checkbox" checked={soloBajo} onChange={(e) => setSoloBajo(e.target.checked)} /> Solo stock bajo</label>
      </div>

      {cargando && <Cargando texto="Cargando inventario…" />}
      <MensajeError texto={error} alReintentar={recargar} />

      {!cargando && !error && (
        filtrados.length === 0 ? (
          <Vacio texto="Ningún producto coincide con los filtros." />
        ) : (
          <>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Producto</th><th>Categoría</th><th>Lote</th><th>Vence</th><th>Stock</th><th>Precio</th><th>Estado</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => (
                    <tr key={p.id} className={p.stock <= p.stockMinimo ? 'bajo' : ''}>
                      <td><Link to={`/admin/inventario/${p.id}`}>{p.nombre}</Link><br /><small className="ayuda">{p.proveedor}</small></td>
                      <td>{p.categoria}</td>
                      <td>{p.lote || '—'}</td>
                      <td>{formatearFecha(p.vencimiento)}</td>
                      <td>{p.stock} <small className="ayuda">/ mín. {p.stockMinimo}</small></td>
                      <td>{formatearMoneda(p.precio)}</td>
                      <td>{estadoProducto(p)}</td>
                      <td className="celda-acciones">
                        <Link to={`/admin/inventario/${p.id}`} className="boton boton-mini boton-secundario">Ver</Link>
                        {esAdmin && <button className="boton-mini btn-secundario" onClick={() => setEditando(p)}>Editar</button>}
                        {esAdmin && <button className="boton-mini btn-peligro" onClick={() => setPorEliminar(p)}>Eliminar</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="ayuda">Mostrando {filtrados.length} de {productos.length} productos · Valor: {formatearMoneda(valorFiltrado)}</p>
          </>
        )
      )}

      <Modal titulo={editando?.id ? `Editar: ${editando.nombre}` : 'Nuevo producto'} abierto={Boolean(editando)} alCerrar={() => setEditando(null)} ancho={680}>
        {editando && <ProductoForm inicial={editando} categorias={categorias} alGuardar={guardar} alCancelar={() => setEditando(null)} />}
      </Modal>

      <Confirmar
        abierto={Boolean(porEliminar)}
        mensaje={`¿Eliminar "${porEliminar?.nombre}"? También se borrará su historial de movimientos.`}
        alAceptar={confirmarEliminar}
        alCancelar={() => setPorEliminar(null)}
        procesando={eliminando}
      />
    </section>
  );
}
