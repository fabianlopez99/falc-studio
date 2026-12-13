import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { EVENTO_SESION_EXPIRADA, TOKEN_KEY } from '../api/cliente';
import { cerrarSesion, iniciarSesion, obtenerSesion } from '../api/servicios';

const USER_KEY = 'falc_usuario';
const AuthContext = createContext(null);

const leerUsuarioGuardado = () => {
  try {
    const guardado = localStorage.getItem(USER_KEY);
    return guardado && localStorage.getItem(TOKEN_KEY) ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
};

/** Provee el estado de sesión a toda la aplicación (Context API) */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);
  const [sesionExpirada, setSesionExpirada] = useState(false);

  const limpiar = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUsuario(null);
  }, []);

  // Al cargar la app se verifica con la API que el token guardado siga vigente
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) obtenerSesion().catch(() => {});
  }, []);

  // El interceptor de Axios avisa cuando el servidor responde 401 (token vencido o inválido)
  useEffect(() => {
    const alExpirar = () => {
      if (localStorage.getItem(USER_KEY)) setSesionExpirada(true);
      limpiar();
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, [limpiar]);

  const login = async (nombreUsuario, contrasena) => {
    const { token, usuario: datos } = await iniciarSesion(nombreUsuario, contrasena);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(datos));
    setSesionExpirada(false);
    setUsuario(datos);
  };

  const logout = async () => {
    try {
      await cerrarSesion();
    } catch {
      // si el servidor no responde, igual se cierra la sesión localmente
    } finally {
      limpiar();
    }
  };

  const valor = {
    usuario,
    autenticado: Boolean(usuario),
    esAdmin: usuario?.rol === 'admin',
    sesionExpirada,
    login,
    logout,
  };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

/** Hook personalizado para consumir el contexto de autenticación */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
