const pool = require('../config/db');

const esEnteroPositivo = (valor) => Number.isInteger(Number(valor)) && Number(valor) > 0;

const crearVenta = async (req, res) => {
  const { items, metodo_pago: metodoPago } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'La venta debe incluir al menos un producto' });
  }

  for (const item of items) {
    if (!esEnteroPositivo(item.producto_id) || !esEnteroPositivo(item.cantidad)) {
      return res.status(400).json({ error: 'Cada item debe tener producto_id y cantidad válidos' });
    }
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const detalles = [];
    let total = 0;

    for (const item of items) {
      const { rows } = await client.query(
        'SELECT id, precio, stock FROM productos WHERE id = $1 AND activo = TRUE FOR UPDATE',
        [item.producto_id]
      );

      if (rows.length === 0) {
        throw Object.assign(new Error(`El producto ${item.producto_id} no existe`), { status: 404 });
      }

      const producto = rows[0];
      const cantidad = Number(item.cantidad);

      if (producto.stock < cantidad) {
        throw Object.assign(
          new Error(`Stock insuficiente para el producto "${producto.id}" (disponible: ${producto.stock})`),
          { status: 409 }
        );
      }

      const precioUnitario = Number(producto.precio);
      const subtotal = precioUnitario * cantidad;
      total += subtotal;
      detalles.push({ producto_id: producto.id, cantidad, precio_unitario: precioUnitario, subtotal });
    }

    const { rows: ventaRows } = await client.query(
      `INSERT INTO ventas (total, metodo_pago)
       VALUES ($1, $2)
       RETURNING id, fecha, total, metodo_pago`,
      [total, metodoPago || 'efectivo']
    );
    const venta = ventaRows[0];

    for (const detalle of detalles) {
      await client.query(
        `INSERT INTO venta_detalle (venta_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [venta.id, detalle.producto_id, detalle.cantidad, detalle.precio_unitario, detalle.subtotal]
      );

      await client.query('UPDATE productos SET stock = stock - $1 WHERE id = $2', [
        detalle.cantidad,
        detalle.producto_id
      ]);
    }

    await client.query('COMMIT');

    res.status(201).json({ ...venta, items: detalles });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error('Error al crear venta:', error);
    res.status(500).json({ error: 'Error al crear la venta' });
  } finally {
    client.release();
  }
};

const listarVentasHoy = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, fecha, total, metodo_pago
       FROM ventas
       WHERE fecha::date = CURRENT_DATE
       ORDER BY fecha DESC`
    );

    const totalDia = rows.reduce((acumulado, venta) => acumulado + Number(venta.total), 0);

    res.json({ ventas: rows, totalDia });
  } catch (error) {
    console.error('Error al listar ventas del día:', error);
    res.status(500).json({ error: 'Error al listar ventas del día' });
  }
};

module.exports = {
  crearVenta,
  listarVentasHoy
};
