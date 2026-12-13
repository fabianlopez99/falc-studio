import axios from 'axios';

export const TOKEN_KEY = 'falc_token';
export const EVENTO_SESION_EXPIRADA = 'falc:sesion-expirada';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

/** Instancia de Axios configurada con la URL base de la API */
const cliente = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de petición: adjunta el token JWT en cada llamada
cliente.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de respuesta: normaliza el mensaje de error y detecta sesiones vencidas
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const status = error.response?.status;
    let mensaje = error.response?.data?.mensaje;
    if (!mensaje) {
      mensaje = error.code === 'ECONNABORTED'
        ? 'El servidor tardó demasiado en responder. Intente de nuevo.'
        : 'No fue posible conectar con el servidor';
    }
    const esLogin = error.config?.url?.includes('/auth/login');
    if (status === 401 && !esLogin) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA)); // AuthContext cierra la sesión
    }
    const err = new Error(mensaje);
    err.status = status;
    err.errores = error.response?.data?.errores || [];
    return Promise.reject(err);
  }
);

export default cliente;
