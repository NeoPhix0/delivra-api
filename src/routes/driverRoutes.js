/**
 * Routes Driver
 * Définit les endpoints pour l'espace chauffeur
 */

const express = require('express');
const router = express.Router();
const {
  getAvailableDeliveriesHandler,
  acceptDeliveryHandler,
  updateStatusHandler,
  getDeliveriesHandler,
  updateOnlineStatusHandler,
  updateLocationHandler,
  getEarningsHandler,
  getEarningsStatsHandler,
  rejectDeliveryHandler,
  getProfileHandler,
  updateProfileHandler,
} = require('../controllers/driverController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');
const { updateStatusSchema } = require('../validators/driverValidator');

// Toutes les routes driver nécessitent authentification + rôle DRIVER
router.use(authenticate, authorize('DRIVER'));

/**
 * @route   GET /driver/available-deliveries
 * @desc    Livraisons disponibles pour les chauffeurs
 * @access  Private (DRIVER)
 */
router.get('/available-deliveries', getAvailableDeliveriesHandler);

/**
 * @route   POST /driver/deliveries/:id/accept
 * @desc    Le chauffeur accepte une livraison
 * @access  Private (DRIVER)
 */
router.post('/deliveries/:id/accept', acceptDeliveryHandler);

/**
 * @route   POST /driver/deliveries/:id/reject
 * @desc    Le chauffeur rejette une livraison acceptée
 * @access  Private (DRIVER)
 */
router.post('/deliveries/:id/reject', rejectDeliveryHandler);

/**
 * @route   PATCH /driver/deliveries/:id/status
 * @desc    Mise à jour du statut par le chauffeur
 * @access  Private (DRIVER)
 */
router.patch('/deliveries/:id/status', validate(updateStatusSchema), updateStatusHandler);

/**
 * @route   GET /driver/deliveries
 * @desc    Historique des livraisons du chauffeur
 * @access  Private (DRIVER)
 */
router.get('/deliveries', getDeliveriesHandler);

/**
 * @route   PUT /driver/online-status
 * @desc    Met à jour le statut en ligne du chauffeur
 * @access  Private (DRIVER)
 */
router.put('/online-status', updateOnlineStatusHandler);

/**
 * @route   PUT /driver/location
 * @desc    Met à jour la position GPS du chauffeur
 * @access  Private (DRIVER)
 */
router.put('/location', updateLocationHandler);

/**
 * @route   GET /driver/earnings
 * @desc    Récupère les gains du chauffeur
 * @access  Private (DRIVER)
 */
router.get('/earnings', getEarningsHandler);

/**
 * @route   GET /driver/earnings/stats
 * @desc    Récupère les statistiques de gains (today, week, month)
 * @access  Private (DRIVER)
 */
router.get('/earnings/stats', getEarningsStatsHandler);

/**
 * @route   GET /driver/profile
 * @desc    Récupère le profil du chauffeur connecté
 * @access  Private (DRIVER)
 */
router.get('/profile', getProfileHandler);

/**
 * @route   PUT /driver/profile
 * @desc    Met à jour le profil du chauffeur connecté
 * @access  Private (DRIVER)
 */
router.put('/profile', updateProfileHandler);

module.exports = router;
