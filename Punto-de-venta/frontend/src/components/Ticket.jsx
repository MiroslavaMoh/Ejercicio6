import { formatearPrecio, formatearFecha } from '../utils/formato';
import { generarTicketPDF } from '../utils/generarTicketPDF';

function Ticket({ venta, onNuevaVenta }) {
  return (
    <div className="ticket-overlay">
      <div className="ticket">
        <header className="ticket-header">
          <h2>Punto de Venta</h2>
          <p>Folio: {venta.folio}</p>
          <p>Fecha: {formatearFecha(venta.fecha)}</p>
        </header>

        <table className="ticket-tabla">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cant.</th>
              <th>P. unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {venta.items.map((item) => (
              <tr key={item.id}>
                <td>{item.nombre}</td>
                <td>{item.cantidad}</td>
                <td>{formatearPrecio(item.precio)}</td>
                <td>{formatearPrecio(Number(item.precio) * item.cantidad)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ticket-total">
          <span>Total</span>
          <strong>{formatearPrecio(venta.total)}</strong>
        </div>

        <p className="ticket-gracias">¡Gracias por su compra!</p>

        <div className="ticket-acciones no-imprimir">
          <button type="button" onClick={() => window.print()}>
            Imprimir ticket
          </button>
          <button type="button" onClick={() => generarTicketPDF(venta)}>
            Descargar PDF
          </button>
          <button type="button" onClick={onNuevaVenta}>
            Nueva venta
          </button>
        </div>
      </div>
    </div>
  );
}

export default Ticket;
