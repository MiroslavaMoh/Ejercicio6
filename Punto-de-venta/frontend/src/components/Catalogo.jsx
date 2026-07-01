import { useEffect, useMemo, useState } from 'react';
import { obtenerProductos } from '../services/api';
import { formatearPrecio } from '../utils/formato';

function Catalogo({ onAgregar }) {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarProductos() {
      try {
        setCargando(true);
        const data = await obtenerProductos();
        if (!cancelado) {
          setProductos(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelado) setError(err.message);
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    cargarProductos();
    return () => {
      cancelado = true;
    };
  }, []);

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return productos;
    return productos.filter((producto) => producto.nombre.toLowerCase().includes(termino));
  }, [productos, busqueda]);

  return (
    <div className="catalogo">
      <div className="catalogo-header">
        <h2>Catálogo de productos</h2>
        <input
          type="search"
          className="buscador"
          placeholder="Buscar producto por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {cargando && <p>Cargando productos...</p>}
      {error && <p className="error">Error al cargar productos: {error}</p>}

      {!cargando && !error && productosFiltrados.length === 0 && (
        <p>No se encontraron productos.</p>
      )}

      <div className="grid-productos">
        {productosFiltrados.map((producto) => (
          <div className="tarjeta-producto" key={producto.id}>
            <h3>{producto.nombre}</h3>
            {producto.categoria && <p className="categoria">{producto.categoria}</p>}
            <p className="precio">{formatearPrecio(producto.precio)}</p>
            <p className="stock">Stock: {producto.stock}</p>
            <button
              type="button"
              className="boton-agregar"
              disabled={producto.stock <= 0}
              onClick={() => onAgregar(producto)}
            >
              {producto.stock > 0 ? 'Agregar' : 'Sin stock'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Catalogo;
