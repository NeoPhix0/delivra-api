/**
 * Routes Stats
 * Définit les endpoints pour les statistiques
 */

const express = require('express');
const router = express.Router();
const {
  getUserStatsHandler,
  getDriverStatsHandler,
  getAdminStatsHandler,
} = require('../controllers/statsController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

/**
 * @route   GET /stats/user
 * @desc    Statistiques pour l'utilisateur connecté (rôle CLIENT)
 * @access  Private (CLIENT)
 */
router.get('/user', authenticate, authorize('CLIENT'), getUserStatsHandler);

/**
 * @route   GET /stats/driver
 * @desc    Statistiques pour le chauffeur connecté (rôle DRIVER)
 * @access  Private (DRIVER)
 */
router.get('/driver', authenticate, authorize('DRIVER'), getDriverStatsHandler);

/**
 * @route   GET /stats/admin
 * @desc    Statistiques pour l'administrateur (rôle ADMIN)
 * @access  Private (ADMIN)
 */
router.get('/admin', authenticate, authorize('ADMIN'), getAdminStatsHandler);

module.exports = router;