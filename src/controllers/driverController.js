/**
 * Contrôleur Driver
 * Gère les requêtes HTTP pour l'espace chauffeur
 */

const { prisma } = require('../config/prisma');
const logger = require('../config/logger');
const {
  getAvailableDeliveries,
  acceptDelivery,
  driverUpdateStatus,
  getDriverDeliveries,
  updateOnlineStatus,
  updateLocation,
  getDriverEarnings,
  getDriverEarningsStats,
  rejectDelivery,
} = require('../services/driverService');

/**
 * Récupère les livraisons disponibles pour les chauffeurs
 * @route   GET /driver/available-deliveries
 */
const getAvailableDeliveriesHandler = async (req, res) => {
  try {
    const deliveries = await getAvailableDeliveries();

    res.status(200).json({
      success: true,
      data: deliveries,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des livraisons disponibles',
    });
  }
};

/**
 * Le chauffeur accepte une livraison
 * @route   POST /driver/deliveries/:id/accept
 */
const acceptDeliveryHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.user.userId;

    const delivery = await acceptDelivery(id, driverId);

    res.status(200).json({
      success: true,
      data: delivery,
      message: 'Livraison acceptée',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Profil chauffeur incomplet') {
      return res.status(403).json({
        success: false,
        message: 'Profil chauffeur incomplet',
      });
    }
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Livraison non disponible') {
      return res.status(400).json({
        success: false,
        message: 'Livraison non disponible',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'acceptation de la livraison',
    });
  }
};

/**
 * Met à jour le statut d'une livraison assignée au chauffeur
 * @route   PATCH /driver/deliveries/:id/status
 */
const updateStatusHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const driverId = req.user.userId;

    const delivery = await driverUpdateStatus(id, driverId, status);

    res.status(200).json({
      success: true,
      data: delivery,
      message: 'Statut mis à jour',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Non autorisé — cette livraison ne vous est pas assignée') {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }
    if (error.message === 'Statut invalide' || error.message.includes('Transition')) {
      return res.status(400).json({
        success: false,
        message: 'Transition de statut invalide',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
    });
  }
};

/**
 * Historique des livraisons du chauffeur connecté
 * @route   GET /driver/deliveries
 */
const getDeliveriesHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;
    const { status } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const filters = {};
    if (status) filters.status = status;

    const result = await getDriverDeliveries(driverId, filters, page, limit);

    res.status(200).json({
      success: true,
      data: {
        deliveries: result.deliveries,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      },
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'historique',
    });
  }
};

/**
 * Met à jour le statut en ligne du chauffeur
 * @route   PUT /driver/online-status
 */
const updateOnlineStatusHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;
    const { is_online } = req.body;

    if (typeof is_online !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Le champ is_online est requis (boolean)',
      });
    }

    const profile = await updateOnlineStatus(driverId, is_online);

    res.status(200).json({
      success: true,
      data: profile,
      message: is_online ? 'Vous êtes maintenant en ligne' : 'Vous êtes maintenant hors ligne',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Profil chauffeur incomplet') {
      return res.status(403).json({
        success: false,
        message: 'Profil chauffeur incomplet',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut en ligne',
    });
  }
};

/**
 * Met à jour la position GPS du chauffeur
 * @route   PUT /driver/location
 */
const updateLocationHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;
    const { lat, lng } = req.body;

    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Les champs lat et lng (number) sont requis',
      });
    }

    const profile = await updateLocation(driverId, lat, lng);

    res.status(200).json({
      success: true,
      data: profile,
      message: 'Position mise à jour',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Profil chauffeur incomplet') {
      return res.status(403).json({
        success: false,
        message: 'Profil chauffeur incomplet',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la position',
    });
  }
};

/**
 * Récupère les gains du chauffeur
 * @route   GET /driver/earnings
 */
const getEarningsHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;
    const period = req.query.period || 'total';

    const earnings = await getDriverEarnings(driverId, period);

    res.status(200).json({
      success: true,
      data: earnings,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des gains',
    });
  }
};

/**
 * Récupère les statistiques de gains (today, week, month)
 * @route   GET /driver/earnings/stats
 */
const getEarningsStatsHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;

    const stats = await getDriverEarningsStats(driverId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques de gains',
    });
  }
};

/**
 * Rejeter une livraison acceptée
 * @route   POST /driver/deliveries/:id/reject
 */
const rejectDeliveryHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.user.userId;

    const delivery = await rejectDelivery(id, driverId);

    res.status(200).json({
      success: true,
      data: delivery,
      message: 'Livraison rejetée',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Non autorisé — cette livraison ne vous est pas assignée') {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }
    if (error.message === 'Cette livraison ne peut pas être rejetée') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors du rejet de la livraison',
    });
  }
};

/**
 * Récupère le profil du chauffeur connecté
 * @route   GET /driver/profile
 */
const getProfileHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;
    const driverProfile = await prisma.driverProfile.findUnique({
      where: { userId: driverId },
      include: {
        user: {
          select: { id: true, email: true, fullName: true, phone: true, avatar: true },
        },
      },
    });

    if (!driverProfile) {
      return res.status(200).json({ success: true, data: null });
    }

    res.status(200).json({
      success: true,
      data: {
        id: driverProfile.user.id,
        name: driverProfile.user.fullName,
        email: driverProfile.user.email,
        phone: driverProfile.user.phone,
        avatar: driverProfile.user.avatar,
        rating: driverProfile.rating,
        vehicle: {
          type: driverProfile.vehicleType,
          plate: driverProfile.licenseNumber,
        },
        is_online: driverProfile.isOnline,
        is_available: driverProfile.isAvailable,
        experience_years: driverProfile.experienceYears,
        languages: driverProfile.languages,
        total_deliveries: driverProfile.totalDeliveries,
        created_at: driverProfile.createdAt,
        updated_at: driverProfile.updatedAt,
      },
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération du profil' });
  }
};

/**
 * Met à jour le profil du chauffeur connecté
 * @route   PUT /driver/profile
 */
const updateProfileHandler = async (req, res) => {
  try {
    const driverId = req.user.userId;
    const { vehicle_type, license_number, experience_years, languages } = req.body;

    const driverProfile = await prisma.driverProfile.upsert({
      where: { userId: driverId },
      update: {
        ...(vehicle_type && { vehicleType: vehicle_type }),
        ...(license_number && { licenseNumber: license_number }),
        ...(experience_years && { experienceYears: experience_years }),
        ...(languages && { languages }),
      },
      create: {
        userId: driverId,
        vehicleType: vehicle_type || 'MOTORCYCLE',
        licenseNumber: license_number || '',
        experienceYears: experience_years || 0,
        languages: languages || [],
      },
    });

    res.status(200).json({ success: true, data: driverProfile, message: 'Profil mis à jour' });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du profil' });
  }
};

module.exports = {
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
};
