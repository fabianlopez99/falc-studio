import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <section className="panel angosto centrado">
      <h1 className="codigo-error">404</h1>
      <p>La página que busca no existe.</p>
      <Link to="/" className="boton">Volver al inicio</Link>
    </section>
  );
}
