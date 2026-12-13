import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { NotificacionesProvider } from './context/NotificacionesContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificacionesProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </NotificacionesProvider>
    </BrowserRouter>
  </React.StrictMode>
);
