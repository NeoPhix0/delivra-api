/**
 * Configuration principale de l'application Express
 * Initialise les middlewares et les routes
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pinoHttp = require('pino-http');
const rateLimit = require('express-rate-limit');
const logger = require('./config/logger');
const { camelCaseMiddleware } = require('./middlewares/camelCaseMiddleware');
const routes = require('./routes');

const app = express();

// Middlewares de sécurité
app.use(helmet({ crossOriginResourcePolicy: false }));

// Fichiers statiques (avatars, images uploadées)
app.use(express.static('public'));

// Configuration CORS - autorise toutes les origines
const corsOptions = {
  origin: function (origin, callback) {
    // Autorise toutes les origines (y compris les requêtes sans origine comme Postman, curl)
    callback(null, true);
  },
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

// Logging structuré des requêtes HTTP avec Pino
app.use(pinoHttp({ logger }));

// Parsing du JSON dans le corps des requêtes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Normalisation snake_case → camelCase pour les clés du body
app.use(camelCaseMiddleware);

// Rate limiting global : 200 requêtes max par IP sur 1 minute
const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Trop de requêtes, ralentissez',
  },
});

app.use(globalLimiter);

// Rate limiting spécifique à l'authentification : désactivé sur /auth/login et /auth/register
// (lignes app.use('/auth/login', authLimiter) et app.use('/auth/register', authLimiter) retirées)
// Le rate limiter authLimiter reste défini ci-dessous pour usage futur si besoin.

// Routes de l'application
app.use('/', routes);

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    message: 'Route non trouvée',
  });
});

// Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
  logger.error(err);
  res.status(500).json({
    message: 'Erreur interne du serveur',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

module.exports = app;