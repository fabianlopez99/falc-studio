import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import { Outlet } from 'react-router-dom';
import * as api from '../api/servicios';

const InventarioContext = createContext(null);

const estadoInicial = { productos: [], cargando: true, error: null };

/** Reductor: describe cómo cambia el estado del inventario ante cada acción */
function inventarioReducer(estado, accion) {
  switch (accion.type) {
    case 'CARGA_INICIADA':
      return { ...estado, cargando: true, error: null };
    case 'CARGA_EXITOSA':
      return { productos: accion.payload, cargando: false, error: null };
    case 'CARGA_FALLIDA':
      return { ...estado, cargando: false, error: accion.payload };
    case 'PRODUCTO_AGREGADO':
      return { ...estado, productos: [...estado.productos, accion.payload] };
    case 'PRODUCTO_ACTUALIZADO':
      return {
        ...estado,
        productos: estado.productos.map((p) => (p.id === accion.payload.id ? accion.payload : p)),
      };
    case 'PRODUCTO_ELIMINADO':
      return { ...estado, productos: estado.productos.filter((p) => p.id !== accion.payload) };
    default:
      return estado;
  }
}

/** Proveedor del inventario; renderiza las rutas hijas mediante <Outlet /> */
export function InventarioProvider() {
  const [estado, dispatch] = useReducer(inventarioReducer, estadoInicial);

  const cargar = useCallback(async () => {
    dispatch({ type: 'CARGA_INICIADA' });
    try {
      dispatch({ type: 'CARGA_EXITOSA', payload: await api.obtenerProductos() });
    } catch (e) {
      dispatch({ type: 'CARGA_FALLIDA', payload: e.message });
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const acciones = {
    recargar: cargar,
    agregar: async (datos) => dispatch({ type: 'PRODUCTO_AGREGADO', payload: await api.crearProducto(datos) }),
    actualizar: async (id, datos) =>
      dispatch({ type: 'PRODUCTO_ACTUALIZADO', payload: await api.actualizarProducto(id, datos) }),
    eliminar: async (id) => {
      await api.eliminarProducto(id);
      dispatch({ type: 'PRODUCTO_ELIMINADO', payload: id });
    },
    moverStock: async (id, tipo, cantidad, nota) =>
      dispatch({
        type: 'PRODUCTO_ACTUALIZADO',
        payload: await api.registrarMovimiento(id, { tipo, cantidad: Number(cantidad), nota }),
      }),
  };

  return (
    <InventarioContext.Provider value={{ ...estado, ...acciones }}>
      <Outlet />
    </InventarioContext.Provider>
  );
}

export function useInventario() {
  const contexto = useContext(InventarioContext);
  if (!contexto) throw new Error('useInventario debe usarse dentro de <InventarioProvider>');
  return contexto;
}
