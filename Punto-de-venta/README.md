# Punto de Venta (POS)

Aplicación simple de punto de venta: catálogo de productos, carrito, confirmación de venta con ticket imprimible/PDF, reporte de ventas del día y corte de caja.

## Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Base de datos**: PostgreSQL

## Estructura

```
Punto-de-venta/
├── backend/     API REST (Express + PostgreSQL)
└── frontend/    Interfaz del cajero (React + Vite)
```

## Backend

```bash
cd backend
npm install
```

Configurar `backend/.env`:

```
DB_HOST=...
DB_PORT=...
DB_USER=...
DB_PASSWORD=...
DB_NAME=...
PORT=4000
```

Requiere que existan en la base de datos las tablas `productos`, `ventas` y `venta_detalle`.

Levantar el servidor:

```bash
node server.js
```

API disponible en `http://localhost:4000/api`.

### Endpoints

| Método | Ruta                 | Descripción                              |
|--------|----------------------|-------------------------------------------|
| GET    | /productos            | Lista productos activos                   |
| GET    | /productos/:id         | Obtiene un producto                       |
| POST   | /productos             | Crea un producto                          |
| PUT    | /productos/:id         | Actualiza un producto                     |
| DELETE | /productos/:id         | Desactiva un producto                     |
| POST   | /ventas                | Registra una venta (descuenta stock)      |
| GET    | /ventas/hoy            | Lista ventas del día + total acumulado    |

## Frontend

```bash
cd frontend
npm install
```

Configurar `frontend/.env`:

```
VITE_API_URL=http://localhost:4000/api
```

Levantar en modo desarrollo:

```bash
npm run dev
```

Disponible en `http://localhost:5173`.

## Funcionalidades

- Catálogo con búsqueda de productos en tiempo real.
- Carrito con control de cantidades y stock disponible.
- Confirmación de venta contra el backend (persiste en `ventas`/`venta_detalle` y descuenta stock).
- Ticket de venta imprimible y descargable en PDF.
- Reporte de ventas del día con actualización automática.
- Corte de caja: compara el efectivo esperado (según ventas del día) contra el efectivo contado por el cajero.
