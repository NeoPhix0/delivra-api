/**
 * Point d'entrée de l'application
 * Démarre le serveur Express et gère l'arrêt gracieux
 */

require('dotenv').config();

const http = require('http');
const app = require('./src/app');
const config = require('./src/config');
const { testConnection, disconnectPrisma } = require('./src/config/prisma');
const { initializeSocketManager } = require('./src/socket/socketManager');

const PORT = config.port;

// Wrap Express app with HTTP server
const server = http.createServer(app);

// Initialize Socket.io with the HTTP server
const io = initializeSocketManager(server);

server.listen(PORT, async () => {
  console.log(`🚀 Serveur Delivra démarré sur le port ${PORT}`);
  console.log(`📡 Environnement: ${config.env}`);
  console.log(`🔌 Socket.io initialisé`);

  // Test de connexion à la base de données
  const dbConnected = await testConnection();
  if (dbConnected) {
    console.log('✅ Base de données connectée');
  } else {
    console.log('❌ Échec de connexion à la base de données');
  }
});

/**
 * Arrêt gracieux du serveur
 * Ferme les connexions HTTP puis déconnecte Prisma proprement
 */
const gracefulShutdown = async (signal) => {
  console.log(`\n⚠️  Signal ${signal} reçu. Arrêt gracieux en cours...`);

  server.close(async () => {
    try {
      await disconnectPrisma();
      console.log('✅ Connexions fermées. Arrêt terminé.');
      process.exit(0);
    } catch (error) {
      console.error('❌ Erreur lors de la fermeture des connexions:', error);
      process.exit(1);
    }
  });

  // Force l'arrêt si le serveur ne ferme pas dans les 10 secondes
  setTimeout(() => {
    console.error('⚠️  Délai d\'attente dépassé, arrêt forcé.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));