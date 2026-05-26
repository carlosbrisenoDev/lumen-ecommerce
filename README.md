# Lumen Store

Pequeño e-commerce local con catálogo, vista de producto, carrito, confirmación de pedido y administración básica.

- Frontend: **HTML + CSS + JavaScript (vanilla)**
- Backend: **Node.js + Express**
- Base de datos: **MySQL**

---

## Correr en local

### Requisitos
- Node.js
- MySQL (XAMPP/WAMP/MySQL Server)

### 1) Base de datos
Importa `database.sql`. Esto creará la BD `lumen_store` con tablas y datos iniciales.

### 2) Backend
```bash
cd backend
npm install
npm start
```

Si el puerto 3000 está ocupado:
```bash
PORT=3001 npm start
```

Configura tu usuario/password de MySQL en `backend/config.js` si aplica.

### 3) Abrir
- http://localhost:3000

---

## Estructura
```
backend/   (API Express)
frontend/  (sitio estático)
database.sql
```

---

## Funcionalidades
- Catálogo con búsqueda
- Vista de producto
- Carrito (agregar, cambiar cantidad, quitar)
- Confirmación de pedido
- Administración: categorías y productos (inactivar)

---

## Modelo de datos (resumen)
- `categorias` 1 → N `productos`
- `usuarios` 1 → N `carrito`
- `usuarios` 1 → N `pedidos`
- `pedidos` 1 → N `pedido_items`

---

## Nota
El frontend usa un usuario fijo para simplificar el flujo: `USER_ID = 2` en `frontend/js/api.js`.
