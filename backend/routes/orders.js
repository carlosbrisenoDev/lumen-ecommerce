const express = require('express');
const pool = require('../db');

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// POST /api/orders
// Crea un pedido a partir del carrito del usuario.
router.post('/', asyncHandler(async (req, res) => {
  const { user_id, name, email, address, notes } = req.body;
  const userId = Number(user_id);

  if (!userId || !name || !email || !address) {
    return res.status(400).json({ message: 'user_id, name, email, address son requeridos' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [cartItems] = await conn.query(
      `SELECT ci.producto_id, ci.cantidad, p.precio
       FROM carrito ci
       JOIN productos p ON p.id = ci.producto_id
       WHERE ci.usuario_id = ? AND p.activo = 1`,
      [userId]
    );

    if (!cartItems.length) {
      await conn.rollback();
      return res.status(400).json({ message: 'El carrito está vacío' });
    }

    const total = cartItems.reduce((sum, it) => sum + (it.cantidad * Number(it.precio)), 0);

    const [orderResult] = await conn.query(
      `INSERT INTO pedidos (usuario_id, nombre_contacto, email_contacto, direccion, total, estado)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, name, email, address, total.toFixed(2), 'NUEVO']
    );

    const orderId = orderResult.insertId;

    for (const it of cartItems) {
      const subtotal = (it.cantidad * Number(it.precio));
      await conn.query(
        `INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)` ,
        [orderId, it.producto_id, it.cantidad, it.precio, subtotal.toFixed(2)]
      );
    }

    // Notas: no guardamos notes para no agregar más columnas (simple). Solo se usa en frontend.
    void notes;

    await conn.query('DELETE FROM carrito WHERE usuario_id = ?', [userId]);

    await conn.commit();
    res.status(201).json({ id: orderId, total: total.toFixed(2) });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Error creando pedido' });
  } finally {
    conn.release();
  }
}));

// GET /api/orders/:userId (para ver historial simple)
router.get('/:userId', asyncHandler(async (req, res) => {
  const userId = Number(req.params.userId);

  const [orders] = await pool.query(
    `SELECT id, total, estado, created_at
     FROM pedidos
     WHERE usuario_id = ?
     ORDER BY created_at DESC
     LIMIT 20`,
    [userId]
  );

  res.json(orders);
}));

module.exports = router;
