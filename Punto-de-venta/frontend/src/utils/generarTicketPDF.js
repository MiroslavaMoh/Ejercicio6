import { jsPDF } from 'jspdf';
import { formatearPrecio, formatearFecha } from './formato';

const ANCHO_MM = 80;
const MARGEN_MM = 5;
const ALTO_LINEA_MM = 6;
const ALTO_BASE_MM = 55;

export function generarTicketPDF(venta) {
  const altoMm = ALTO_BASE_MM + venta.items.length * ALTO_LINEA_MM;
  const doc = new jsPDF({ unit: 'mm', format: [ANCHO_MM, altoMm] });

  let y = 10;

  doc.setFontSize(12);
  doc.text('Punto de Venta', ANCHO_MM / 2, y, { align: 'center' });

  y += 6;
  doc.setFontSize(9);
  doc.text(`Folio: ${venta.folio}`, MARGEN_MM, y);
  y += 5;
  doc.text(`Fecha: ${formatearFecha(venta.fecha)}`, MARGEN_MM, y);
  y += 4;
  doc.line(MARGEN_MM, y, ANCHO_MM - MARGEN_MM, y);
  y += 5;

  doc.text('Producto', MARGEN_MM, y);
  doc.text('Cant.', ANCHO_MM - 32, y);
  doc.text('Subtotal', ANCHO_MM - MARGEN_MM, y, { align: 'right' });
  y += ALTO_LINEA_MM;

  venta.items.forEach((item) => {
    const subtotal = Number(item.precio) * item.cantidad;
    doc.text(item.nombre.slice(0, 22), MARGEN_MM, y);
    doc.text(String(item.cantidad), ANCHO_MM - 32, y);
    doc.text(formatearPrecio(subtotal), ANCHO_MM - MARGEN_MM, y, { align: 'right' });
    y += ALTO_LINEA_MM;
  });

  doc.line(MARGEN_MM, y, ANCHO_MM - MARGEN_MM, y);
  y += 6;

  doc.setFontSize(11);
  doc.text('Total', MARGEN_MM, y);
  doc.text(formatearPrecio(venta.total), ANCHO_MM - MARGEN_MM, y, { align: 'right' });
  y += 8;

  doc.setFontSize(9);
  doc.text('¡Gracias por su compra!', ANCHO_MM / 2, y, { align: 'center' });

  doc.save(`ticket-${venta.folio}.pdf`);
}
