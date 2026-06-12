/**
 * Configuration Prisma
 * Client Prisma réutilisable pour toute l'application
 */

const { PrismaClient } = require('@prisma/client');

// Création d'une instance unique du client Prisma
// L'URL de connexion est configurée dans prisma/schema.prisma
// Les logs 'query' sont activés uniquement en développement pour éviter
// d'exposer les requêtes SQL en production
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development'
    ? ['query', 'error', 'warn']
    : ['error'],
});

/**
 * Fonction de test de connexion à la base de données
 * Affiche "Connexion Prisma OK" en cas de succès
 */
async function testConnection() {
  try {
    await prisma.$connect();
    console.log('Connexion Prisma OK');
    return true;
  } catch (error) {
    console.error('Erreur de connexion Prisma:', error);
    return false;
  }
}

/**
 * Fermeture propre de la connexion Prisma
 */
async function disconnectPrisma() {
  await prisma.$disconnect();
}

module.exports = {
  prisma,
  testConnection,
  disconnectPrisma,
};
