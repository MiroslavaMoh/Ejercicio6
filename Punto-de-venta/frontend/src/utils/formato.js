export function formatearPrecio(precio) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(precio);
}

export function formatearFecha(fecha) {
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(fecha);
}

export function formatearHora(fecha) {
  return new Intl.DateTimeFormat('es-AR', { timeStyle: 'medium' }).format(fecha);
}
