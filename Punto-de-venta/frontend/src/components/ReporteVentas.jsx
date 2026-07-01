import { useEffect, useState } from 'react';
import { obtenerVentasHoy } from '../services/api';
import { formatearPrecio, formatearHora } from '../utils/formato';

const INTERVALO_ACTUALIZACION_MS = 15000;

function ReporteVentas() {
  const [ventas, setVentas] = useState([]);
  const [totalDia, setTotalDia] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarVentas() {
      try {
        const data = await obtenerVentasHoy();
        if (!cancelado) {
          setVentas(data.ventas);
          setTotalDia(data.totalDia);
          setError(null);
        }
      } catch (err) {
        if (!cancelado) setError(err.message);
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    cargarVentas();
    const intervalo = setInterval(cargarVentas, INTERVALO_ACTUALIZACION_MS);

    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
  }, []);

  return (
    <section className="reporte-ventas">
      <div className="reporte-header">
        <h2>Ventas de hoy</h2>
        <span className="reporte-total">Total del día: {formatearPrecio(totalDia)}</span>
      </div>

      {cargando && <p>Cargando ventas...</p>}
      {error && <p className="error">Error al cargar las ventas: {error}</p>}

      {!cargando && !error && ventas.length === 0 && <p>Todavía no hay ventas registradas hoy.</p>}

      {ventas.length > 0 && (
        <table className="reporte-tabla">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Hora</th>
              <th>Método de pago</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((venta) => (
              <tr key={venta.id}>
                <td>{String(venta.id).padStart(6, '0')}</td>
                <td>{formatearHora(new Date(venta.fecha))}</td>
                <td>{venta.metodo_pago}</td>
                <td>{formatearPrecio(venta.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default ReporteVentas;
