import { createContext, useCallback, useContext, useState } from 'react';

const NotificacionesContext = createContext(null);
let siguienteId = 1;

/** Mensajes emergentes ("toasts") que desaparecen solos después de unos segundos */
export function NotificacionesProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const cerrar = useCallback((id) => setAvisos((lista) => lista.filter((a) => a.id !== id)), []);

  const notificar = useCallback(
    (texto, tipo = 'exito') => {
      const id = siguienteId++;
      setAvisos((lista) => [...lista, { id, texto, tipo }]);
      setTimeout(() => cerrar(id), 4000);
    },
    [cerrar]
  );

  return (
    <NotificacionesContext.Provider value={notificar}>
      {children}
      <div className="avisos" role="status" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className={`aviso aviso-${a.tipo}`}>
            <span>{a.texto}</span>
            <button className="aviso-cerrar" onClick={() => cerrar(a.id)} aria-label="Cerrar">×</button>
          </div>
        ))}
      </div>
    </NotificacionesContext.Provider>
  );
}

export function useNotificar() {
  const contexto = useContext(NotificacionesContext);
  if (!contexto) throw new Error('useNotificar debe usarse dentro de <NotificacionesProvider>');
  return contexto;
}
