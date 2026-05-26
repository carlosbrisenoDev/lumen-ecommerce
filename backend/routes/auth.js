const express = require('express');
const pool = require('../db');
const { hashPassword, generateToken } = require('../utils/auth');

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos' });
  }

  // Buscar usuario
  const [rows] = await pool.query(
    'SELECT id, nombre, email, password_hash, rol FROM usuarios WHERE email = ? LIMIT 1',
    [email.trim()]
  );

  if (!rows.length) {
    return res.status(401).json({ message: 'Credenciales inválidas (usuario no encontrado)' });
  }

  const user = rows[0];
  const inputHash = hashPassword(password);

  if (inputHash !== user.password_hash) {
    return res.status(401).json({ message: 'Credenciales inválidas (contraseña incorrecta)' });
  }

  // Generar token
  const payload = {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol
  };
  
  const token = generateToken(payload);

  res.json({
    token,
    user: payload
  });
}));

// GET /api/auth/me (usar con el token para verificar sesión activa)
router.get('/me', (req, res) => {
  if (req.user) {
    res.json({ user: req.user });
  } else {
    res.json({ user: null });
  }
});

module.exports = router;
