-- Lumen Store (MySQL)
-- Importa este archivo completo.

CREATE DATABASE IF NOT EXISTS lumen_store CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE lumen_store;

-- Limpieza (por si re-importas)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS pedido_items;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS carrito;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

-- Tabla: usuarios
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('cliente','admin') NOT NULL DEFAULT 'cliente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: categorias
CREATE TABLE categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: productos
CREATE TABLE productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  imagen_url VARCHAR(255),
  stock INT NOT NULL DEFAULT 10,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_productos_categorias
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

-- Tabla: carrito (cada fila es un item del carrito)
CREATE TABLE carrito (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_carrito_usuarios
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_carrito_productos
    FOREIGN KEY (producto_id) REFERENCES productos(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

-- Tabla: pedidos (cabecera)
CREATE TABLE pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  nombre_contacto VARCHAR(120) NOT NULL,
  email_contacto VARCHAR(120) NOT NULL,
  direccion VARCHAR(200) NOT NULL,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  estado VARCHAR(30) NOT NULL DEFAULT 'NUEVO',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedidos_usuarios
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

-- Detalle del pedido
CREATE TABLE pedido_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_pedido_items_pedidos
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_pedido_items_productos
    FOREIGN KEY (producto_id) REFERENCES productos(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

-- Datos iniciales
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
  ('Admin', 'admin@lumen.local', '52c3b4b220a7e2e554504466a1f9e9ed10eb2403ec4223113f5793ca16adfcd7', 'admin'),
  ('Cliente', 'cliente@lumen.local', 'ea7aa905d3ebc6351b54cd7345a724acc6c0a833fac54700639bfe7b09b808da', 'cliente');

INSERT INTO categorias (nombre) VALUES
  ('Tecnología'),
  ('Ropa'),
  ('Hogar');

INSERT INTO productos (categoria_id, nombre, descripcion, precio, imagen_url, stock) VALUES
  (1, 'Audífonos inalámbricos', 'Sonido claro y micrófono integrado para llamadas.', 349.00, 'https://picsum.photos/seed/headphones/800/600', 20),
  (1, 'Mouse inalámbrico', 'Mouse cómodo con conexión 2.4G, ideal para oficina.', 199.00, 'https://picsum.photos/seed/mousewireless/800/600', 15),
  (1, 'Teclado mecánico compacto', 'Formato 75% con switches táctiles y retroiluminación.', 599.00, 'https://picsum.photos/seed/keyboard/800/600', 8),
  (2, 'Playera básica cuello redondo', 'Algodón suave, corte regular, fácil de combinar.', 129.00, 'https://picsum.photos/seed/tshirt/800/600', 30),
  (2, 'Sudadera ligera', 'Sudadera cómoda para uso diario, interior suave.', 299.00, 'https://picsum.photos/seed/hoodie/800/600', 12),
  (3, 'Taza de cerámica 350 ml', 'Taza resistente para café, té o chocolate.', 89.00, 'https://picsum.photos/seed/mug/800/600', 25),
  (3, 'Lámpara LED de escritorio', 'Luz blanca cálida con brazo flexible.', 219.00, 'https://picsum.photos/seed/desklamp/800/600', 10),
  (3, 'Organizador de escritorio', 'Bandejas para accesorios, papelería y cables.', 159.00, 'https://picsum.photos/seed/deskorganizer/800/600', 18);

-- Carrito inicial (Cliente id = 2)
INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES
  (2, 1, 1),
  (2, 6, 2);
