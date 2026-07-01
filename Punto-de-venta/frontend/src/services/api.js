const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function manejarRespuesta(res) {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Error en la solicitud (${res.status})`);
  }
  return data;
}

export async function obtenerProductos() {
  const res = await fetch(`${API_URL}/productos`);
  return manejarRespuesta(res);
}

export async function obtenerProducto(id) {
  const res = await fetch(`${API_URL}/productos/${id}`);
  return manejarRespuesta(res);
}

export async function crearProducto(producto) {
  const res = await fetch(`${API_URL}/productos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(producto),
  });
  return manejarRespuesta(res);
}

export async function actualizarProducto(id, cambios) {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cambios),
  });
  return manejarRespuesta(res);
}

export async function eliminarProducto(id) {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'DELETE',
  });
  return manejarRespuesta(res);
}

export async function crearVenta(venta) {
  const res = await fetch(`${API_URL}/ventas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(venta),
  });
  return manejarRespuesta(res);
}

export async function obtenerVentasHoy() {
  const res = await fetch(`${API_URL}/ventas/hoy`);
  return manejarRespuesta(res);
}
