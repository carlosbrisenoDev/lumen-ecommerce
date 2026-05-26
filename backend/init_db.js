const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function init() {
  const sqlPath = path.join(__dirname, '..', 'database.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  // Conectar temporalmente sin base de datos seleccionada, ya que la crearemos si no existe
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    multipleStatements: true
  });

  console.log('Conectado a MySQL. Ejecutando database.sql...');
  try {
    await connection.query(sql);
    console.log('Base de datos inicializada exitosamente.');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
  } finally {
    await connection.end();
  }
}

init();
