const mysql = require('mysql2/promise');
const { db } = require('./config');

// Pool = varias conexiones reutilizables (rápido y simple)
const pool = mysql.createPool({
  host: db.host,
  user: db.user,
  password: db.password,
  database: db.database,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});

module.exports = pool;
