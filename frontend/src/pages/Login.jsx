import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, autenticado } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ usuario: '', contrasena: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const destino = location.state?.desde || '/admin/inventario';
  if (autenticado) return <Navigate to={destino} replace />;

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await login(form.usuario, form.contrasena);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="panel angosto">
      <h1>Ingreso administrativo</h1>
      <form onSubmit={enviar} className="formulario">
        <label>
          Usuario
          <input name="usuario" value={form.usuario} onChange={cambiar} required autoComplete="username" />
        </label>
        <label>
          Contraseña
          <input name="contrasena" type="password" value={form.contrasena} onChange={cambiar} required autoComplete="current-password" />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <p className="ayuda">Usuario de prueba: admin / falc2026</p>
    </section>
  );
}
