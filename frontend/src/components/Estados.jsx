/** Componentes pequeños para estados de carga, vacío y error */
export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="cargando" role="status">
      <span className="spinner" aria-hidden="true" /> {texto}
    </div>
  );
}

export function Vacio({ texto, children }) {
  return (
    <div className="vacio">
      <p>{texto}</p>
      {children}
    </div>
  );
}

export function MensajeError({ texto, alReintentar }) {
  if (!texto) return null;
  return (
    <div className="mensaje-error" role="alert">
      <span>⚠ {texto}</span>
      {alReintentar && <button className="btn-secundario" onClick={alReintentar}>Reintentar</button>}
    </div>
  );
}

/** Etiqueta de color para estados (stock bajo, cita pendiente, etc.) */
export function Insignia({ tipo = 'neutro', children }) {
  return <span className={`insignia insignia-${tipo}`}>{children}</span>;
}
