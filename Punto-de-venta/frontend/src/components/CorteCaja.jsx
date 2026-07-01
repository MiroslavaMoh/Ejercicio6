import { useEffect, useState } from 'react';
import { obtenerVentasHoy } from '../services/api';
import { formatearPrecio } from '../utils/formato';

function CorteCaja() {
  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [efectivoReportado, setEfectivoReportado] = useState('');

  useEffect(() => {
    let cancelado = false;

    async function cargarVentas() {
      try {
        const data = await obtenerVentasHoy();
        if (!cancelado) {
          setVentas(data.ventas);
          setError(null);
        }
      } catch (err) {
        if (!cancelado) setError(err.message);
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    cargarVentas();
    return () => {
      cancelado = true;
    };
  }, []);

  const efectivoEsperado = ventas
    .filter((venta) => venta.metodo_pago === 'efectivo')
    .reduce((acc, venta) => acc + Number(venta.total), 0);

  const hayReporte = efectivoReportado.trim() !== '';
  const reportado = Number(efectivoReportado) || 0;
  const diferencia = reportado - efectivoEsperado;

  let estado = 'cuadra';
  if (diferencia > 0) estado = 'sobante';
  if (diferencia < 0) estado = 'faltante';

  return (
    <section className="corte-caja">
      <h2>Corte de caja</h2>

      {cargando && <p>Cargando ventas del día...</p>}
      {error && <p className="error">Error al cargar las ventas: {error}</p>}

      {!cargando && !error && (
        <>
          <div className="corte-linea">
            <span>Efectivo esperado (ventas en efectivo de hoy)</span>
            <strong>{formatearPrecio(efectivoEsperado)}</strong>
          </div>

          <label className="corte-input">
            Efectivo contado por el cajero
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={efectivoReportado}
              onChange={(e) => setEfectivoReportado(e.target.value)}
              placeholder="0.00"
            />
          </label>

          {hayReporte && (
            <div className={`corte-diferencia corte-${estado}`}>
              <span>
                {estado === 'cuadra' && 'La caja cuadra'}
                {estado === 'sobante' && 'Sobante'}
                {estado === 'faltante' && 'Faltante'}
              </span>
              <strong>{formatearPrecio(Math.abs(diferencia))}</strong>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default CorteCaja;
