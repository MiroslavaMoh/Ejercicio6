const pool = require('../config/db');

const esNumero = (valor) => valor !== undefined && valor !== null && valor !== '' && !isNaN(Number(valor));

const listarProductos = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, precio, stock, categoria, activo FROM productos WHERE activo = TRUE ORDER BY id'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al listar productos:', error);
    res.status(500).json({ error: 'Error al listar productos' });
  }
};

const obtenerProducto = async (req, res) => {
  const { id } = req.params;
  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, precio, stock, categoria, activo FROM productos WHERE id = $1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
};

const crearProducto = async (req, res) => {
  const { nombre, precio, stock, categoria } = req.body;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }
  if (!esNumero(precio) || Number(precio) < 0) {
    return res.status(400).json({ error: 'El precio debe ser un número válido' });
  }
  if (!esNumero(stock) || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    return res.status(400).json({ error: 'El stock debe ser un número entero válido' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO productos (nombre, precio, stock, categoria)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nombre, precio, stock, categoria, activo`,
      [nombre.trim(), Number(precio), Number(stock), categoria || null]
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error al crear producto' });
  }
};

const actualizarProducto = async (req, res) => {
  const { id } = req.params;
  const { nombre, precio, stock, categoria } = req.body;

  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  const campos = [];
  const valores = [];
  let indice = 1;

  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'El nombre no puede estar vacío' });
    }
    campos.push(`nombre = $${indice++}`);
    valores.push(nombre.trim());
  }

  if (precio !== undefined) {
    if (!esNumero(precio) || Number(precio) < 0) {
      return res.status(400).json({ error: 'El precio debe ser un número válido' });
    }
    campos.push(`precio = $${indice++}`);
    valores.push(Number(precio));
  }

  if (stock !== undefined) {
    if (!esNumero(stock) || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ error: 'El stock debe ser un número entero válido' });
    }
    campos.push(`stock = $${indice++}`);
    valores.push(Number(stock));
  }

  if (categoria !== undefined) {
    campos.push(`categoria = $${indice++}`);
    valores.push(categoria || null);
  }

  if (campos.length === 0) {
    return res.status(400).json({ error: 'Debe enviar al menos un campo para actualizar' });
  }

  valores.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE productos SET ${campos.join(', ')} WHERE id = $${indice} AND activo = TRUE
       RETURNING id, nombre, precio, stock, categoria, activo`,
      valores
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
};

const eliminarProducto = async (req, res) => {
  const { id } = req.params;
  if (!esNumero(id)) {
    return res.status(400).json({ error: 'El id debe ser numérico' });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE productos SET activo = FALSE WHERE id = $1 AND activo = TRUE
       RETURNING id, nombre, precio, stock, categoria, activo`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ mensaje: 'Producto desactivado correctamente', producto: rows[0] });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
};

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
