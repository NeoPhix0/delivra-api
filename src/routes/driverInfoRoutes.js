/**
 * Routes Driver Info
 * Endpoints pour les informations publiques des chauffeurs
 * (séparé de driverRoutes.js qui nécessite authentification DRIVER)
 */

const express = require('express');
const router = express.Router();
const { prisma } = require('../config/prisma');
const { authenticate } = require('../middlewares/authMiddleware');

/**
 * @route   GET /drivers/available
 * @desc    Liste des chauffeurs disponibles
 * @access  Private
 */
router.get('/available', authenticate, async (req, res) => {
  try {
    const drivers = await prisma.driverProfile.findMany({
      where: {
        isAvailable: true,
        isOnline: true,
      },
      include: {
        user: {
          select: { id: true, fullName: true, phone: true, avatar: true },
        },
      },
    });
    const result = drivers.map((d) => ({
      id: d.user.id,
      full_name: d.user.fullName,
      phone: d.user.phone,
      rating: d.rating,
      total_deliveries: d.totalDeliveries,
      vehicle_type: d.vehicleType,
      is_online: d.isOnline,
      profile_picture: d.user.avatar,
    }));
    res.status(200).json(result);
  } catch (error) {
    console.error('Erreur chauffeurs disponibles:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

/**
 * @route   GET /drivers/:id
 * @desc    Détails d'un chauffeur par ID utilisateur
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const driverId = parseInt(req.params.id, 10);
    const profile = await prisma.driverProfile.findUnique({
      where: { userId: driverId },
      include: {
        user: {
          select: { id: true, fullName: true, phone: true, avatar: true },
        },
      },
    });
    if (!profile) {
      return res.status(404).json({ message: 'Chauffeur non trouvé' });
    }
    res.status(200).json({
      id: profile.user.id,
      name: profile.user.fullName,
      phone: profile.user.phone,
      rating: profile.rating,
      total_deliveries: profile.totalDeliveries,
      vehicle: { type: profile.vehicleType, plate: profile.licenseNumber },
      profile_picture: profile.user.avatar,
      experience_years: profile.experienceYears,
      languages: profile.languages,
      is_online: profile.isOnline,
    });
  } catch (error) {
    console.error('Erreur détail chauffeur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;