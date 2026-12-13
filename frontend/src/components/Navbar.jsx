import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, autenticado, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [abierto, setAbierto] = useState(false);

  // Cierra el menú móvil al cambiar de página
  useEffect(() => setAbierto(false), [location.pathname]);

  const salir = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="marca">FALC <span>Studio</span></Link>
      <button className="menu-movil" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-label="Abrir menú">
        ☰
      </button>
      <nav className={abierto ? 'abierto' : ''}>
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/galeria">Galería</NavLink>
        <NavLink to="/agendar">Agenda tu cita</NavLink>
        {autenticado ? (
          <>
            <span className="separador" />
            <NavLink to="/admin" end>Panel</NavLink>
            <NavLink to="/admin/inventario">Inventario</NavLink>
            <NavLink to="/admin/alertas">Alertas</NavLink>
            <NavLink to="/admin/citas">Citas</NavLink>
            <NavLink to="/admin/galeria">Publicar</NavLink>
            <span className="usuario" title={`Rol: ${usuario.rol}`}>
              {usuario.nombre} <small className={`rol rol-${usuario.rol}`}>{usuario.rol}</small>
            </span>
            <button className="btn-secundario" onClick={salir}>Salir</button>
          </>
        ) : (
          <NavLink to="/login" className="btn-ingresar">Ingresar</NavLink>
        )}
      </nav>
    </header>
  );
}
