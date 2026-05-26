const path = require('path');
const express = require('express');
const cors = require('cors');
const { app: appConfig } = require('./config');

const categoriesRoutes = require('./routes/categories');
const productsRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const ordersRoutes = require('./routes/orders');
const usersRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const { authMiddleware } = require('./middleware/auth');

const app = express();

// Para que fetch() funcione fácil en local
app.use(cors());
app.use(express.json());

// Parsear token si existe
app.use(authMiddleware);

// API
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/auth', authRoutes);

// Frontend estático (se sirve desde /frontend)
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Rutas "bonitas" (para que al recargar no se rompa)
app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));
app.get('/catalog', (req, res) => res.sendFile(path.join(frontendPath, 'catalog.html')));
app.get('/product', (req, res) => res.sendFile(path.join(frontendPath, 'product.html')));
app.get('/cart', (req, res) => res.sendFile(path.join(frontendPath, 'cart.html')));
app.get('/contact', (req, res) => res.sendFile(path.join(frontendPath, 'contact.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(frontendPath, 'admin.html')));
app.get('/login', (req, res) => res.sendFile(path.join(frontendPath, 'login.html')));

// Manejo de errores: evita que el servidor se caiga si MySQL está apagado.
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // mysql2 a veces lanza AggregateError con message vacío, por eso hacemos detalle manual.
  let detail = err.sqlMessage || err.message;
  if (!detail && Array.isArray(err.errors)) {
    detail = err.errors.map(e => e.message).join(' | ');
  }
  if (!detail && err.code === 'ECONNREFUSED') {
    detail = 'No se pudo conectar a MySQL en localhost:3306';
  }

  if (req.path.startsWith('/api')) {
    return res.status(500).json({
      message: 'Error en el servidor (revisa MySQL y config.js)',
      code: err.code || null,
      detail: detail || ''
    });
  }

  res.status(500).send('Error en el servidor');
});

const port = process.env.PORT || appConfig.port;

app.listen(port, () => {
  console.log(`Servidor listo en http://localhost:${port}`);
});
