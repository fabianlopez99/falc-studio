import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerResumen } from '../../api/servicios';
import { useAuth } from '../../context/AuthContext';
import { useInventario } from '../../context/InventarioContext';
import { Cargando, Insignia, MensajeError } from '../../components/Estados';
import { capitalizar, formatearFechaHora, formatearMoneda } from '../../utils/formato';

function Kpi({ titulo, valor, detalle, tipo = '', enlace }) {
  const contenido = (
    <>
      <span className="kpi-titulo">{titulo}</span>
      <strong className="kpi-valor">{valor}</strong>
      {detalle && <span className="kpi-detalle">{detalle}</span>}
    </>
  );
  return enlace ? <Link to={enlace} className={`kpi ${tipo}`}>{contenido}</Link> : <div className={`kpi ${tipo}`}>{contenido}</div>;
}

/** Gráfico de barras horizontal hecho con CSS (sin librerías) */
function Barras({ datos, campo, etiqueta, formato = (v) => v }) {
  const maximo = Math.max(1, ...datos.map((d) => d[campo]));
  if (!datos.length) return <p className="ayuda">Sin datos en este periodo.</p>;
  return (
    <ul className="barras">
      {datos.map((d) => (
        <li key={d[etiqueta]}>
          <span className="barras-etiqueta">{d[etiqueta]}</span>
          <span className="barras-pista"><span className="barras-relleno" style={{ width: `${(d[campo] / maximo) * 100}%` }} /></span>
          <span className="barras-valor">{formato(d[campo])}</span>
        </li>
      ))}
    </ul>
  );
}

/** Panel de control: indicadores clave del estudio */
export default function Panel() {
  const { usuario } = useAuth();
  const { productos } = useInventario();
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState(null);

  const cargar = useCallback(() => {
    setError(null);
    obtenerResumen().then(setResumen).catch((e) => setError(e.message));
  }, []);

  // Se recarga cuando cambia el inventario (p. ej., después de registrar un movimiento)
  useEffect(() => {
    cargar();
  }, [cargar, productos]);

  if (error) return <MensajeError texto={error} alReintentar={cargar} />;
  if (!resumen) return <Cargando texto="Cargando indicadores…" />;

  return (
    <section>
      <div className="titulo-seccion">
        <div>
          <h1>Hola, {usuario.nombre.split(' ')[0]}</h1>
          <p className="subtitulo">Resumen del estudio al día de hoy.</p>
        </div>
        <Link to="/admin/inventario" className="boton">Ir al inventario</Link>
      </div>

      <div className="kpis">
        <Kpi titulo="Productos" valor={resumen.totalProductos} detalle={`${resumen.unidades} unidades en stock`} enlace="/admin/inventario" />
        <Kpi titulo="Valor del inventario" valor={formatearMoneda(resumen.valorInventario)} detalle="stock × precio unitario" />
        <Kpi titulo="Stock bajo" valor={resumen.stockBajo} detalle="por reabastecer" tipo={resumen.stockBajo ? 'kpi-alerta' : 'kpi-ok'} enlace="/admin/alertas" />
        <Kpi titulo="Por vencer (30 días)" valor={resumen.porVencer} detalle="revisar lotes" tipo={resumen.porVencer ? 'kpi-alerta' : 'kpi-ok'} enlace="/admin/alertas" />
        <Kpi titulo="Citas pendientes" valor={resumen.citasPendientes} detalle="por confirmar" tipo={resumen.citasPendientes ? 'kpi-info' : ''} enlace="/admin/citas" />
        <Kpi titulo="Trabajos publicados" valor={resumen.trabajosPublicados} detalle="en la galería" enlace="/admin/galeria" />
      </div>

      <div className="rejilla-2 tarjetas-panel">
        <article className="panel">
          <h2>Consumo últimos 30 días</h2>
          <p className="ayuda">Unidades que salieron del inventario, por categoría.</p>
          <Barras datos={resumen.consumoPorCategoria} campo="unidades" etiqueta="categoria" formato={(v) => `${v} u.`} />
        </article>
        <article className="panel">
          <h2>Valor del stock por categoría</h2>
          <p className="ayuda">Dónde está invertido el dinero del inventario.</p>
          <Barras datos={resumen.stockPorCategoria} campo="valor" etiqueta="categoria" formato={formatearMoneda} />
        </article>
      </div>

      <article className="panel">
        <h2>Movimientos recientes</h2>
        <table className="tabla">
          <thead>
            <tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Usuario</th><th>Nota</th></tr>
          </thead>
          <tbody>
            {resumen.movimientosRecientes.map((m) => (
              <tr key={m.id}>
                <td>{formatearFechaHora(m.fecha)}</td>
                <td><Link to={`/admin/inventario/${m.productoId}`}>{m.producto}</Link></td>
                <td><Insignia tipo={m.tipo === 'entrada' ? 'ok' : 'neutro'}>{capitalizar(m.tipo)}</Insignia></td>
                <td>{m.tipo === 'entrada' ? '+' : '−'}{m.cantidad}</td>
                <td>{m.usuario}</td>
                <td>{m.nota || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </section>
  );
}
