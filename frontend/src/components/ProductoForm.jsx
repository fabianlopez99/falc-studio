import { useState } from 'react';

const VACIO = { nombre: '', categoria: '', proveedor: '', lote: '', vencimiento: '', stock: 0, stockMinimo: 0, precio: 0 };

/** Validación en el navegador (la API vuelve a validar: nunca se confía solo en el cliente) */
function validar(f) {
  const errores = {};
  if (!f.nombre.trim()) errores.nombre = 'Escriba el nombre del producto';
  if (!f.categoria.trim()) errores.categoria = 'Indique la categoría';
  if (!Number.isInteger(Number(f.stock)) || Number(f.stock) < 0) errores.stock = 'Entero mayor o igual a 0';
  if (!Number.isInteger(Number(f.stockMinimo)) || Number(f.stockMinimo) < 0) errores.stockMinimo = 'Entero mayor o igual a 0';
  if (Number(f.precio) < 0 || Number.isNaN(Number(f.precio))) errores.precio = 'Valor mayor o igual a 0';
  return errores;
}

/** Formulario para crear o editar un producto del inventario */
export default function ProductoForm({ inicial, categorias = [], alGuardar, alCancelar }) {
  const [form, setForm] = useState({ ...VACIO, ...inicial, vencimiento: inicial?.vencimiento || '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: undefined });
  };

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validar(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;
    setGuardando(true);
    setErrorApi(null);
    try {
      await alGuardar({
        ...form,
        vencimiento: form.vencimiento || null,
        stock: Number(form.stock),
        stockMinimo: Number(form.stockMinimo),
        precio: Number(form.precio),
      });
    } catch (err) {
      setErrorApi(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const Campo = ({ nombre, etiqueta, ...props }) => (
    <label className={errores[nombre] ? 'con-error' : ''}>
      {etiqueta}
      <input name={nombre} value={form[nombre]} onChange={cambiar} {...props} />
      {errores[nombre] && <small className="error">{errores[nombre]}</small>}
    </label>
  );

  return (
    <form onSubmit={enviar} className="formulario" noValidate>
      <div className="rejilla-2">
        {Campo({ nombre: 'nombre', etiqueta: 'Nombre *', placeholder: 'Tinta negra 30 ml', autoFocus: true })}
        {Campo({ nombre: 'categoria', etiqueta: 'Categoría *', placeholder: 'Tintas', list: 'lista-categorias' })}
        {Campo({ nombre: 'proveedor', etiqueta: 'Proveedor', placeholder: 'Dynamic Colors' })}
        {Campo({ nombre: 'lote', etiqueta: 'Lote', placeholder: 'L-2026-08' })}
        {Campo({ nombre: 'vencimiento', etiqueta: 'Fecha de vencimiento', type: 'date' })}
        {Campo({ nombre: 'precio', etiqueta: 'Precio unitario (COP)', type: 'number', min: 0, step: 100 })}
        {Campo({ nombre: 'stock', etiqueta: 'Stock actual *', type: 'number', min: 0 })}
        {Campo({ nombre: 'stockMinimo', etiqueta: 'Stock mínimo *', type: 'number', min: 0 })}
      </div>
      <datalist id="lista-categorias">
        {categorias.map((c) => <option key={c} value={c} />)}
      </datalist>
      {errorApi && <p className="error">{errorApi}</p>}
      <div className="acciones">
        {alCancelar && <button type="button" className="btn-secundario" onClick={alCancelar}>Cancelar</button>}
        <button type="submit" disabled={guardando}>{guardando ? 'Guardando…' : inicial?.id ? 'Guardar cambios' : 'Registrar producto'}</button>
      </div>
    </form>
  );
}
