import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <section className="panel angosto">
      <h1>404</h1>
      <p>La página que busca no existe.</p>
      <Link to="/galeria">Ir a la galería</Link>
    </section>
  );
}
