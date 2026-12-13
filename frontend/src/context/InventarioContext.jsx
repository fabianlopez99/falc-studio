import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { Outlet } from 'react-router-dom';
import * as api from '../api/servicios';

const InventarioContext = createContext(null);

const estadoInicial = { productos: [], cargando: true, error: null };

/** Reductor: describe cómo cambia el estado del inventario ante cada acción */
export function inventarioReducer(estado, accion) {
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

/** Proveedor del inventario; renderiza las rutas hijas del panel mediante <Outlet /> */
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

  // Valores derivados: se recalculan solo cuando cambian los productos
  const categorias = useMemo(
    () => [...new Set(estado.productos.map((p) => p.categoria))].sort((a, b) => a.localeCompare(b, 'es')),
    [estado.productos]
  );

  const acciones = {
    recargar: cargar,
    agregar: async (datos) => {
      const nuevo = await api.crearProducto(datos);
      dispatch({ type: 'PRODUCTO_AGREGADO', payload: nuevo });
      return nuevo;
    },
    actualizar: async (id, datos) => {
      const actualizado = await api.actualizarProducto(id, datos);
      dispatch({ type: 'PRODUCTO_ACTUALIZADO', payload: actualizado });
      return actualizado;
    },
    eliminar: async (id) => {
      await api.eliminarProducto(id);
      dispatch({ type: 'PRODUCTO_ELIMINADO', payload: id });
    },
    moverStock: async (id, tipo, cantidad, nota) => {
      const actualizado = await api.registrarMovimiento(id, { tipo, cantidad: Number(cantidad), nota });
      dispatch({ type: 'PRODUCTO_ACTUALIZADO', payload: actualizado });
      return actualizado;
    },
  };

  return (
    <InventarioContext.Provider value={{ ...estado, categorias, ...acciones }}>
      <Outlet />
    </InventarioContext.Provider>
  );
}

export function useInventario() {
  const contexto = useContext(InventarioContext);
  if (!contexto) throw new Error('useInventario debe usarse dentro de <InventarioProvider>');
  return contexto;
}
