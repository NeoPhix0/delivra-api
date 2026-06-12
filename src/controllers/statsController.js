/**
 * Contrôleur Stats
 * Gère les requêtes HTTP pour les statistiques
 */

const logger = require('../config/logger');
const {
  getUserStats,
  getDriverStats,
  getAdminStats,
} = require('../services/statsService');

/**
 * Statistiques pour l'utilisateur connecté (rôle CLIENT)
 * @route   GET /stats/user
 * @access  Private (CLIENT)
 */
const getUserStatsHandler = async (req, res) => {
  try {
    const stats = await getUserStats(req.user.userId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
    });
  }
};

/**
 * Statistiques pour le chauffeur connecté (rôle DRIVER)
 * @route   GET /stats/driver
 * @access  Private (DRIVER)
 */
const getDriverStatsHandler = async (req, res) => {
  try {
    const stats = await getDriverStats(req.user.userId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
    });
  }
};

/**
 * Statistiques pour l'administrateur (rôle ADMIN)
 * @route   GET /stats/admin
 * @access  Private (ADMIN)
 */
const getAdminStatsHandler = async (req, res) => {
  try {
    const stats = await getAdminStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
    });
  }
};

module.exports = {
  getUserStatsHandler,
  getDriverStatsHandler,
  getAdminStatsHandler,
};