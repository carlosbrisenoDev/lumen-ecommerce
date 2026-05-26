const express = require('express');
const pool = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Express 4 NO atrapa errores de funciones async automáticamente.
// Este wrapper evita que el servidor se caiga si falla MySQL u otra promesa.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/products?search=&category=
router.get('/', asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const category = Number(req.query.category || 0);

  const where = ['p.activo = 1'];
  const params = [];

  if (search) {
    where.push('(p.nombre LIKE ? OR p.descripcion LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (category) {
    where.push('p.categoria_id = ?');
    params.push(category);
  }

  const sql = `
    SELECT p.id, p.nombre, p.precio, p.imagen_url, p.stock,
           c.nombre AS categoria
    FROM productos p
    JOIN categorias c ON c.id = p.categoria_id
    WHERE ${where.join(' AND ')}
    ORDER BY p.created_at DESC
  `;

  const [rows] = await pool.query(sql, params);
  res.json(rows);
}));

// GET /api/products/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const [rows] = await pool.query(
    `SELECT p.*, c.nombre AS categoria
     FROM productos p
     JOIN categorias c ON c.id = p.categoria_id
     WHERE p.id = ?`,
    [id]
  );

  if (!rows.length) return res.status(404).json({ message: 'Producto no encontrado' });
  res.json(rows[0]);
}));

// POST /api/products
router.post('/', requireAdmin, asyncHandler(async (req, res) => {
  const { categoria_id, nombre, descripcion, precio, imagen_url, stock, activo } = req.body;
  if (!categoria_id || !nombre || precio == null) {
    return res.status(400).json({ message: 'categoria_id, nombre y precio son requeridos' });
  }

  const [result] = await pool.query(
    `INSERT INTO productos (categoria_id, nombre, descripcion, precio, imagen_url, stock, activo)
     VALUES (?, ?, ?, ?, ?, ?, ?)` ,
    [categoria_id, nombre, descripcion || '', precio, imagen_url || '', stock ?? 10, activo ?? 1]
  );

  res.status(201).json({ id: result.insertId, ...req.body });
}));

// PUT /api/products/:id
router.put('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { categoria_id, nombre, descripcion, precio, imagen_url, stock, activo } = req.body;

  await pool.query(
    `UPDATE productos
     SET categoria_id = ?, nombre = ?, descripcion = ?, precio = ?, imagen_url = ?, stock = ?, activo = ?
     WHERE id = ?`,
    [categoria_id, nombre, descripcion || '', precio, imagen_url || '', stock ?? 10, activo ?? 1, id]
  );

  res.json({ id: Number(id), ...req.body });
}));

// DELETE /api/products/:id
router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;

  // En vez de borrar de verdad, lo marcamos inactivo (más "realista" y evita errores)
  await pool.query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
  res.status(204).send();
}));

module.exports = router;
