/**
 * Configuration centralisée de l'application
 * Valide les variables d'environnement critiques au démarrage
 */

const config = {
  port: parseInt(process.env.PORT) || 3000,
  env: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

// Validation critique : JWT_SECRET doit être défini
if (!config.jwtSecret) {
  console.error('FATAL: JWT_SECRET n\'est pas défini dans les variables d\'environnement.');
  console.error('Arrêt du serveur pour éviter l\'utilisation d\'un secret par défaut dangereux.');
  process.exit(1);
}

// Validation critique : JWT_REFRESH_SECRET doit être défini
if (!config.jwtRefreshSecret) {
  console.error('FATAL: JWT_REFRESH_SECRET n\'est pas défini dans les variables d\'environnement.');
  process.exit(1);
}

module.exports = config;