/**
 * Middleware de normalisation snake_case → camelCase
 * Convertit les clés des objets reçus en snake_case vers le camelCase
 * attendu par Prisma et le code métier
 */

function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

function convertKeysToCamel(obj) {
  if (Array.isArray(obj)) {
    return obj.map(convertKeysToCamel);
  }
  if (obj !== null && typeof obj === 'object') {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        snakeToCamel(key),
        convertKeysToCamel(value),
      ])
    );
  }
  return obj;
}

const camelCaseMiddleware = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = convertKeysToCamel(req.body);
  }
  next();
};

module.exports = { camelCaseMiddleware };