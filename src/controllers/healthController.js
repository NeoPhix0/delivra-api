/**
 * Contrôleur pour la vérification de santé de l'API
 * Vérifie le bon fonctionnement du serveur et de la base de données
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const healthCheck = async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'ok',
      version: process.env.npm_package_version || '1.0.0',
      uptime: `${Math.floor(process.uptime())}s`,
      database: 'ok',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'unreachable',
      timestamp: new Date().toISOString(),
    });
  }
};

module.exports = { healthCheck };