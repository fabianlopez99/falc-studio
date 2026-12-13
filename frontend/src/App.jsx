import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import PiePagina from './components/PiePagina';
import RutaPrivada from './components/RutaPrivada';
import { InventarioProvider } from './context/InventarioContext';
import Inicio from './pages/Inicio';
import Galeria from './pages/Galeria';
import AgendarCita from './pages/AgendarCita';
import Login from './pages/Login';
import NoEncontrada from './pages/NoEncontrada';
import Panel from './pages/admin/Panel';
import Inventario from './pages/admin/Inventario';
import DetalleProducto from './pages/admin/DetalleProducto';
import Alertas from './pages/admin/Alertas';
import Citas from './pages/admin/Citas';
import GaleriaAdmin from './pages/admin/GaleriaAdmin';

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="contenedor">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Inicio />} />
          <Route path="/galeria" element={<Galeria />} />
          <Route path="/agendar" element={<AgendarCita />} />
          <Route path="/login" element={<Login />} />

          {/* Rutas privadas: requieren sesión iniciada (rutas anidadas con <Outlet />) */}
          <Route
            path="/admin"
            element={
              <RutaPrivada>
                <InventarioProvider />
              </RutaPrivada>
            }
          >
            <Route index element={<Panel />} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="inventario/:id" element={<DetalleProducto />} />
            <Route path="alertas" element={<Alertas />} />
            <Route path="citas" element={<Citas />} />
            <Route path="galeria" element={<GaleriaAdmin />} />
          </Route>

          <Route path="/inicio" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
      <PiePagina />
    </div>
  );
}
