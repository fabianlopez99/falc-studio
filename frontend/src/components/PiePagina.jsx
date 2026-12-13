import { Link } from 'react-router-dom';

export default function PiePagina() {
  return (
    <footer className="pie">
      <div>
        <strong className="marca">FALC <span>Studio</span></strong>
        <p>Tatuajes con bioseguridad certificada · Bogotá, Colombia</p>
      </div>
      <div className="pie-enlaces">
        <Link to="/galeria">Galería</Link>
        <Link to="/agendar">Agenda tu cita</Link>
        <Link to="/login">Acceso del estudio</Link>
      </div>
      <p className="pie-legal">© {new Date().getFullYear()} FALC Studio · Proyecto académico · Corporación Universitaria Iberoamericana</p>
    </footer>
  );
}
