import axios from 'axios';

const TOKEN_KEY = 'falc_token';

/** Instancia de Axios configurada con la URL base de la API */
const cliente = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de petición: adjunta el token en cada llamada
cliente.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de respuesta: normaliza el mensaje de error
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const mensaje = error.response?.data?.mensaje || 'No fue posible conectar con el servidor';
    if (error.response?.status === 401) localStorage.removeItem(TOKEN_KEY);
    return Promise.reject(new Error(mensaje));
  }
);

export { TOKEN_KEY };
export default cliente;
