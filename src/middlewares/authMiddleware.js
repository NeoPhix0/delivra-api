/**
 * Middleware d'authentification JWT
 * Vérifie la validité du token JWT dans les requêtes
 */

const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Middleware d'authentification
 * Vérifie la présence et la validité du token JWT dans le header Authorization
 */
const authenticate = (req, res, next) => {
  try {
    // Récupération du token depuis le header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Token d\'authentification manquant ou invalide',
      });
    }

    // Extraction du token (enlever "Bearer ")
    const token = authHeader.substring(7);

    // Vérification du token
    const decoded = jwt.verify(token, config.jwtSecret);

    // Ajout des informations utilisateur décodées à la requête
    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Token d\'authentification invalide',
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token d\'authentification expiré',
      });
    }
    return res.status(500).json({
      message: 'Erreur lors de la vérification du token',
    });
  }
};

/**
 * Middleware d'autorisation par rôle
 * Vérifie que l'utilisateur a le rôle requis
 * @param {string[]} allowedRoles - Liste des rôles autorisés
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Utilisateur non authentifié',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Accès non autorisé pour ce rôle',
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize,
};
