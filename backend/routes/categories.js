const express = require('express');
const pool = require('../db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/categories
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT id, nombre FROM categorias ORDER BY nombre');
  res.json(rows);
}));

// POST /api/categories
router.post('/', requireAdmin, asyncHandler(async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) return res.status(400).json({ message: 'nombre es requerido' });

  const [result] = await pool.query('INSERT INTO categorias (nombre) VALUES (?)', [nombre]);
  res.status(201).json({ id: result.insertId, nombre });
}));

// PUT /api/categories/:id
router.put('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nombre } = req.body;
  if (!nombre) return res.status(400).json({ message: 'nombre es requerido' });

  await pool.query('UPDATE categorias SET nombre = ? WHERE id = ?', [nombre, id]);
  res.json({ id: Number(id), nombre });
}));

// DELETE /api/categories/:id
router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Si hay productos en esa categoría, MySQL bloqueará el delete (RESTRICT)
  await pool.query('DELETE FROM categorias WHERE id = ?', [id]);
  res.status(204).send();
}));

module.exports = router;
