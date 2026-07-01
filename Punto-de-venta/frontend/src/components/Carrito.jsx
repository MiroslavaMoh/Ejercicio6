import { useMemo } from 'react';
import { formatearPrecio } from '../utils/formato';

function Carrito({ items, onAumentar, onDisminuir, onEliminar, onConfirmar, enviando, error }) {
  const total = useMemo(
    () => items.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0),
    [items]
  );

  return (
    <aside className="carrito">
      <h2>Carrito</h2>

      {items.length === 0 ? (
        <p>No hay productos agregados.</p>
      ) : (
        <ul className="carrito-lista">
          {items.map((item) => {
            const subtotal = Number(item.precio) * item.cantidad;
            const alcanzoStock = item.cantidad >= item.stock;
            return (
              <li className="carrito-item" key={item.id}>
                <div className="carrito-item-info">
                  <span className="carrito-item-nombre">{item.nombre}</span>
                  <span className="carrito-item-precio">{formatearPrecio(item.precio)} c/u</span>
                </div>

                <div className="carrito-item-cantidad">
                  <button
                    type="button"
                    onClick={() => onDisminuir(item.id)}
                    aria-label={`Disminuir cantidad de ${item.nombre}`}
                  >
                    −
                  </button>
                  <span>{item.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => onAumentar(item.id)}
                    disabled={alcanzoStock}
                    aria-label={`Aumentar cantidad de ${item.nombre}`}
                    title={alcanzoStock ? 'No hay más stock disponible' : undefined}
                  >
                    +
                  </button>
                </div>

                <span className="carrito-item-subtotal">{formatearPrecio(subtotal)}</span>

                <button
                  type="button"
                  className="carrito-item-eliminar"
                  onClick={() => onEliminar(item.id)}
                  aria-label={`Eliminar ${item.nombre} del carrito`}
                >
                  Eliminar
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="carrito-total">
        <span>Total</span>
        <strong>{formatearPrecio(total)}</strong>
      </div>

      {error && <p className="error">{error}</p>}

      <button
        type="button"
        className="boton-confirmar-venta"
        disabled={items.length === 0 || enviando}
        onClick={onConfirmar}
      >
        {enviando ? 'Confirmando...' : 'Confirmar venta'}
      </button>
    </aside>
  );
}

export default Carrito;
