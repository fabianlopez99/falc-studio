import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, autenticado, sesionExpirada } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ usuario: '', contrasena: '' });
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const destino = location.state?.desde || '/admin';
  if (autenticado) return <Navigate to={destino} replace />;

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await login(form.usuario.trim(), form.contrasena);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="panel angosto">
      <h1>Ingreso del estudio</h1>
      {sesionExpirada && <p className="aviso-inline">Su sesión expiró. Ingrese de nuevo para continuar.</p>}
      <form onSubmit={enviar} className="formulario">
        <label>
          Usuario
          <input name="usuario" value={form.usuario} onChange={cambiar} required autoComplete="username" autoFocus />
        </label>
        <label>
          Contraseña
          <div className="campo-contrasena">
            <input name="contrasena" type={verContrasena ? 'text' : 'password'} value={form.contrasena} onChange={cambiar}
              required autoComplete="current-password" />
            <button type="button" className="btn-icono" onClick={() => setVerContrasena(!verContrasena)}
              aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{verContrasena ? '🙈' : '👁'}</button>
          </div>
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <div className="ayuda credenciales">
        <p><b>Usuarios de prueba</b></p>
        <p>Administrador: admin / falc2026</p>
        <p>Artista: artista / tinta2026</p>
      </div>
    </section>
  );
}
