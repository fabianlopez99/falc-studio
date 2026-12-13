import { useCallback, useEffect, useState } from 'react';
import { actualizarTrabajo, eliminarTrabajo, obtenerGaleria, publicarTrabajo } from '../../api/servicios';
import { useAuth } from '../../context/AuthContext';
import { useNotificar } from '../../context/NotificacionesContext';
import { Confirmar } from '../../components/Modal';
import { Cargando, MensajeError } from '../../components/Estados';

const VACIO = { titulo: '', estilo: '', artista: '', descripcion: '', imagenUrl: '' };
const ESTILOS = ['Black & Grey', 'Fine Line', 'Realismo', 'Tradicional', 'Geométrico'];

/** Gestión de la galería pública: publicar, editar y retirar trabajos */
export default function GaleriaAdmin() {
  const { usuario, esAdmin } = useAuth();
  const notificar = useNotificar();
  const [trabajos, setTrabajos] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ ...VACIO, artista: usuario.nombre.split(' ')[0] });
  const [editandoId, setEditandoId] = useState(null);
  const [errorForm, setErrorForm] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [porEliminar, setPorEliminar] = useState(null);

  const cargar = useCallback(() => {
    obtenerGaleria().then(setTrabajos).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const reiniciar = () => {
    setForm({ ...VACIO, artista: usuario.nombre.split(' ')[0] });
    setEditandoId(null);
    setErrorForm(null);
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.estilo.trim() || !/^https?:\/\//.test(form.imagenUrl)) {
      return setErrorForm('Título, estilo y una URL de imagen (http/https) son obligatorios');
    }
    setGuardando(true);
    setErrorForm(null);
    try {
      if (editandoId) {
        const t = await actualizarTrabajo(editandoId, form);
        setTrabajos((lista) => lista.map((x) => (x.id === t.id ? t : x)));
        notificar('Trabajo actualizado');
      } else {
        const t = await publicarTrabajo(form);
        setTrabajos((lista) => [t, ...lista]);
        notificar('Trabajo publicado en la galería');
      }
      reiniciar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const editar = (t) => {
    setEditandoId(t.id);
    setForm({ titulo: t.titulo, estilo: t.estilo, artista: t.artista, descripcion: t.descripcion, imagenUrl: t.imagenUrl });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminar = async () => {
    try {
      await eliminarTrabajo(porEliminar.id);
      setTrabajos((lista) => lista.filter((t) => t.id !== porEliminar.id));
      notificar('Trabajo retirado de la galería');
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setPorEliminar(null);
    }
  };

  return (
    <section>
      <h1>Publicar en la galería</h1>
      <div className="rejilla-publicar">
        <form onSubmit={guardar} className="panel formulario">
          <h2>{editandoId ? 'Editar trabajo' : 'Nuevo trabajo'}</h2>
          <label>Título *<input name="titulo" value={form.titulo} onChange={cambiar} maxLength={100} /></label>
          <label>Estilo *
            <input name="estilo" value={form.estilo} onChange={cambiar} list="lista-estilos" maxLength={40} />
            <datalist id="lista-estilos">{ESTILOS.map((s) => <option key={s} value={s} />)}</datalist>
          </label>
          <label>Artista<input name="artista" value={form.artista} onChange={cambiar} maxLength={60} /></label>
          <label>URL de la imagen *<input name="imagenUrl" value={form.imagenUrl} onChange={cambiar} placeholder="https://…" /></label>
          <label>Descripción<textarea name="descripcion" rows={3} value={form.descripcion} onChange={cambiar} maxLength={300} /></label>
          {errorForm && <p className="error">{errorForm}</p>}
          <div className="acciones">
            {editandoId && <button type="button" className="btn-secundario" onClick={reiniciar}>Cancelar</button>}
            <button type="submit" disabled={guardando}>{guardando ? 'Guardando…' : editandoId ? 'Guardar cambios' : 'Publicar'}</button>
          </div>
        </form>

        <div className="panel vista-previa">
          <h2>Vista previa</h2>
          {/^https?:\/\//.test(form.imagenUrl) ? (
            <figure className="tarjeta">
              <img src={form.imagenUrl} alt="Vista previa" />
              <figcaption><strong>{form.titulo || 'Título'}</strong><span>{form.estilo || 'Estilo'} · {form.artista}</span></figcaption>
            </figure>
          ) : (
            <p className="ayuda">Pegue la URL de una imagen para ver cómo quedará la tarjeta. Puede probar con https://picsum.photos/seed/falc-nuevo/600/600</p>
          )}
        </div>
      </div>

      <h2>Trabajos publicados</h2>
      <MensajeError texto={error} alReintentar={cargar} />
      {!trabajos && !error && <Cargando />}
      <div className="galeria">
        {trabajos?.map((t) => (
          <figure key={t.id} className="tarjeta">
            <img src={t.imagenUrl} alt={t.titulo} loading="lazy" />
            <figcaption>
              <strong>{t.titulo}</strong>
              <span>{t.estilo} · {t.artista}</span>
              <div className="acciones">
                <button className="boton-mini btn-secundario" onClick={() => editar(t)}>Editar</button>
                {esAdmin && <button className="boton-mini btn-peligro" onClick={() => setPorEliminar(t)}>Retirar</button>}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      <Confirmar abierto={Boolean(porEliminar)} mensaje={`¿Retirar "${porEliminar?.titulo}" de la galería pública?`} textoAceptar="Retirar"
        alAceptar={eliminar} alCancelar={() => setPorEliminar(null)} />
    </section>
  );
}
