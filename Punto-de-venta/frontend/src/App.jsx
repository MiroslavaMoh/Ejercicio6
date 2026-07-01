import { useState } from 'react';
import Catalogo from './components/Catalogo';
import Carrito from './components/Carrito';
import Ticket from './components/Ticket';
import ReporteVentas from './components/ReporteVentas';
import CorteCaja from './components/CorteCaja';
import { crearVenta as crearVentaApi } from './services/api';
import './App.css';

function App() {
  const [vista, setVista] = useState('caja');
  const [carrito, setCarrito] = useState([]);
  const [venta, setVenta] = useState(null);
  const [enviandoVenta, setEnviandoVenta] = useState(false);
  const [errorVenta, setErrorVenta] = useState(null);
  const [refrescoCatalogo, setRefrescoCatalogo] = useState(0);

  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);
      if (existente) {
        if (existente.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      if (producto.stock <= 0) return prev;
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  const aumentarCantidad = (id) => {
    setCarrito((prev) =>
      prev.map((item) =>
        item.id === id && item.cantidad < item.stock ? { ...item, cantidad: item.cantidad + 1 } : item
      )
    );
  };

  const disminuirCantidad = (id) => {
    setCarrito((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item))
        .filter((item) => item.cantidad > 0)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const confirmarVenta = async () => {
    if (carrito.length === 0) return;
    setEnviandoVenta(true);
    setErrorVenta(null);

    try {
      const ventaCreada = await crearVentaApi({
        items: carrito.map((item) => ({ producto_id: item.id, cantidad: item.cantidad })),
        metodo_pago: 'efectivo',
      });

      setVenta({
        folio: String(ventaCreada.id).padStart(6, '0'),
        fecha: new Date(ventaCreada.fecha),
        items: carrito,
        total: Number(ventaCreada.total),
      });
      setCarrito([]);
      setRefrescoCatalogo((n) => n + 1);
    } catch (error) {
      setErrorVenta(error.message);
    } finally {
      setEnviandoVenta(false);
    }
  };

  const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);

  return (
    <div className="pos-layout">
      <header className="pos-header">
        <h1>Punto de Venta</h1>
        <nav className="pos-nav">
          <button
            type="button"
            className={vista === 'caja' ? 'activo' : ''}
            onClick={() => setVista('caja')}
          >
            Caja
          </button>
          <button
            type="button"
            className={vista === 'reporte' ? 'activo' : ''}
            onClick={() => setVista('reporte')}
          >
            Reporte del día
          </button>
          <button
            type="button"
            className={vista === 'corte' ? 'activo' : ''}
            onClick={() => setVista('corte')}
          >
            Corte de caja
          </button>
        </nav>
        <span className="carrito-resumen">Carrito: {totalItems} producto(s)</span>
      </header>

      {vista === 'caja' && (
        <main className="pos-main">
          <Catalogo key={refrescoCatalogo} onAgregar={agregarAlCarrito} />
          <Carrito
            items={carrito}
            onAumentar={aumentarCantidad}
            onDisminuir={disminuirCantidad}
            onEliminar={eliminarDelCarrito}
            onConfirmar={confirmarVenta}
            enviando={enviandoVenta}
            error={errorVenta}
          />
        </main>
      )}

      {vista === 'reporte' && (
        <main>
          <ReporteVentas />
        </main>
      )}

      {vista === 'corte' && (
        <main>
          <CorteCaja />
        </main>
      )}

      {venta && <Ticket venta={venta} onNuevaVenta={() => setVenta(null)} />}
    </div>
  );
}

export default App;
