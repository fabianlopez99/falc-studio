import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import RutaPrivada from './components/RutaPrivada';
import { InventarioProvider } from './context/InventarioContext';
import Galeria from './pages/Galeria';
import Login from './pages/Login';
import Inventario from './pages/Inventario';
import DetalleProducto from './pages/DetalleProducto';
import Alertas from './pages/Alertas';
import NoEncontrada from './pages/NoEncontrada';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="contenedor">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Navigate to="/galeria" replace />} />
          <Route path="/galeria" element={<Galeria />} />
          <Route path="/login" element={<Login />} />

          {/* Rutas privadas: requieren sesión iniciada */}
          <Route
            path="/admin"
            element={
              <RutaPrivada>
                <InventarioProvider />
              </RutaPrivada>
            }
          >
            <Route index element={<Navigate to="inventario" replace />} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="inventario/:id" element={<DetalleProducto />} />
            <Route path="alertas" element={<Alertas />} />
          </Route>

          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </>
  );
}
