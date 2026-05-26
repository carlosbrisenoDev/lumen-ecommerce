const express = require('express');
const pool = require('../db');

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/users
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT id, nombre, email, rol FROM usuarios ORDER BY id');
  res.json(rows);
}));

module.exports = router;
