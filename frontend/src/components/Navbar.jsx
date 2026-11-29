import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, autenticado, logout } = useAuth();
  const navigate = useNavigate();

  const salir = async () => {
    await logout();
    navigate('/galeria');
  };

  return (
    <header className="navbar">
      <span className="marca">FALC Studio</span>
      <nav>
        <NavLink to="/galeria">Galería</NavLink>
        {autenticado ? (
          <>
            <NavLink to="/admin/inventario">Inventario</NavLink>
            <NavLink to="/admin/alertas">Alertas</NavLink>
            <span className="usuario">{usuario.nombre}</span>
            <button className="btn-secundario" onClick={salir}>Salir</button>
          </>
        ) : (
          <NavLink to="/login">Ingresar</NavLink>
        )}
      </nav>
    </header>
  );
}
