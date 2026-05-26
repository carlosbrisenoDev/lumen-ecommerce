const crypto = require('crypto');

const SALT = 'lumen_store_salt_1298';
// En una app productiva esto vendría de variables de entorno (process.env.JWT_SECRET)
const TOKEN_SECRET = 'lumen_jwt_secret_998242171129';

/**
 * Genera el hash HMAC-SHA256 para una contraseña usando la sal del sistema.
 */
function hashPassword(password) {
  if (!password) return '';
  return crypto.createHmac('sha256', SALT).update(password).digest('hex');
}

/**
 * Genera un token firmado localmente (sin dependencias como jsonwebtoken).
 * Formato: base64(payload).signature
 */
function generateToken(payload) {
  const payloadStr = JSON.stringify(payload);
  const payloadB64 = Buffer.from(payloadStr).toString('base64url');
  
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');
    
  return `${payloadB64}.${signature}`;
}

/**
 * Verifica un token firmado. Devuelve el payload si es válido, de lo contrario null.
 */
function verifyToken(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  
  const [payloadB64, signature] = parts;
  
  const expectedSignature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');
    
  if (signature !== expectedSignature) {
    return null;
  }
  
  try {
    const payloadStr = Buffer.from(payloadB64, 'base64url').toString('utf8');
    return JSON.parse(payloadStr);
  } catch (e) {
    return null;
  }
}

module.exports = {
  hashPassword,
  generateToken,
  verifyToken
};
