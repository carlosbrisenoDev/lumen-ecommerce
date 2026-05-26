const { verifyToken } = require('../utils/auth');

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    req.user = null;
    return next();
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    req.user = null;
    return next();
  }

  const token = parts[1];
  const user = verifyToken(token);
  req.user = user;
  next();
}

function requireUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Sesión no iniciada o token no válido' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Sesión no iniciada o token no válido' });
  }
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado: se requiere rol de administrador' });
  }
  next();
}

module.exports = {
  authMiddleware,
  requireUser,
  requireAdmin
};
