import { useEffect } from 'react';

/** Ventana modal reutilizable: se cierra con Escape, con el botón × o haciendo clic afuera */
export default function Modal({ titulo, abierto, alCerrar, children, ancho = 560 }) {
  useEffect(() => {
    if (!abierto) return undefined;
    const tecla = (e) => e.key === 'Escape' && alCerrar();
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
    };
  }, [abierto, alCerrar]);

  if (!abierto) return null;
  return (
    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} style={{ maxWidth: ancho }}>
        <div className="modal-cabecera">
          <h2>{titulo}</h2>
          <button className="btn-icono" onClick={alCerrar} aria-label="Cerrar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Diálogo de confirmación (reemplaza window.confirm) */
export function Confirmar({ abierto, mensaje, textoAceptar = 'Eliminar', alAceptar, alCancelar, procesando }) {
  return (
    <Modal titulo="Confirmar" abierto={abierto} alCerrar={alCancelar} ancho={420}>
      <p>{mensaje}</p>
      <div className="acciones">
        <button className="btn-secundario" onClick={alCancelar} disabled={procesando}>Cancelar</button>
        <button className="btn-peligro" onClick={alAceptar} disabled={procesando}>{procesando ? 'Procesando…' : textoAceptar}</button>
      </div>
    </Modal>
  );
}
