const express = require('express');
const pool = require('../db');

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/cart/:userId
router.get('/:userId', asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);

  const [items] = await pool.query(
    `SELECT ci.id, ci.cantidad,
            p.id AS producto_id, p.nombre, p.precio, p.imagen_url
     FROM carrito ci
     JOIN productos p ON p.id = ci.producto_id
     WHERE ci.usuario_id = ? AND p.activo = 1
     ORDER BY ci.created_at DESC`,
    [userId]
  );

  res.json(items);
}));

// POST /api/cart/:userId  { product_id, quantity }
router.post('/:userId', asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);
  const productId = Number(req.body.product_id);
  const quantity = Number(req.body.quantity || 1);

  if (!productId) return res.status(400).json({ message: 'product_id es requerido' });

  // Si ya existe, solo sumamos cantidad
  const [existing] = await pool.query(
    'SELECT id, cantidad FROM carrito WHERE usuario_id = ? AND producto_id = ? LIMIT 1',
    [userId, productId]
  );

  if (existing.length) {
    const newQty = existing[0].cantidad + quantity;
    await pool.query('UPDATE carrito SET cantidad = ? WHERE id = ?', [newQty, existing[0].id]);
    return res.status(200).json({ id: existing[0].id, cantidad: newQty });
  }

  const [result] = await pool.query(
    'INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES (?, ?, ?)',
    [userId, productId, quantity]
  );

  res.status(201).json({ id: result.insertId, cantidad: quantity });
}));

// PUT /api/cart/item/:itemId  { quantity }
router.put('/item/:itemId', asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  const quantity = Number(req.body.quantity || 1);

  if (quantity <= 0) {
    await pool.query('DELETE FROM carrito WHERE id = ?', [itemId]);
    return res.status(204).send();
  }

  await pool.query('UPDATE carrito SET cantidad = ? WHERE id = ?', [quantity, itemId]);
  res.json({ id: itemId, cantidad: quantity });
}));

// DELETE /api/cart/item/:itemId
router.delete('/item/:itemId', asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  await pool.query('DELETE FROM carrito WHERE id = ?', [itemId]);
  res.status(204).send();
}));

// POST /api/cart/:userId/clear
router.post('/:userId/clear', asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);
  await pool.query('DELETE FROM carrito WHERE usuario_id = ?', [userId]);
  res.status(204).send();
}));

module.exports = router;
