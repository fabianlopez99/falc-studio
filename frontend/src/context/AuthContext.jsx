import { createContext, useContext, useState } from 'react';
import { TOKEN_KEY } from '../api/cliente';
import { iniciarSesion, cerrarSesion } from '../api/servicios';

const USER_KEY = 'falc_usuario';
const AuthContext = createContext(null);

/** Provee el estado de sesión a toda la aplicación (Context API) */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem(USER_KEY);
    return guardado ? JSON.parse(guardado) : null;
  });

  const login = async (nombreUsuario, contrasena) => {
    const { token, usuario: datos } = await iniciarSesion(nombreUsuario, contrasena);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(datos));
    setUsuario(datos);
  };

  const logout = async () => {
    try {
      await cerrarSesion();
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setUsuario(null);
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, autenticado: Boolean(usuario), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook personalizado para consumir el contexto de autenticación */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
