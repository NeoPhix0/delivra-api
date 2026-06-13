/**
 * Contrôleur Delivery
 * Gère les requêtes HTTP pour les livraisons
 */

const { prisma } = require('../config/prisma');
const logger = require('../config/logger');
const {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  updateDeliveryStatus,
  assignDriverToDelivery,
  cancelDelivery,
} = require('../services/deliveryService');

/**
 * Créer une nouvelle livraison
 * @route   POST /deliveries
 * @desc    Crée une livraison pour le client connecté
 * @access  Private (CLIENT)
 */
const createDeliveryHandler = async (req, res) => {
  try {
    const { pickupAddress, deliveryAddress, pickupLat, pickupLng, deliveryLat, deliveryLng, notes, categoryId, pickupPhone, deliveryPhone, weight } = req.body;

    const delivery = await createDelivery(
      {
        pickupAddress: pickupAddress.trim(),
        deliveryAddress: deliveryAddress.trim(),
        pickupLat: pickupLat ? parseFloat(pickupLat) : null,
        pickupLng: pickupLng ? parseFloat(pickupLng) : null,
        deliveryLat: deliveryLat ? parseFloat(deliveryLat) : null,
        deliveryLng: deliveryLng ? parseFloat(deliveryLng) : null,
        notes: notes ? notes.trim() : null,
        categoryId: categoryId && categoryId !== "" ? parseInt(categoryId, 10) : undefined,
        pickupPhone: pickupPhone || null,
        deliveryPhone: deliveryPhone || null,
        weight: weight ? parseFloat(weight) : null,
      },
      req.user.userId
    );

    res.status(201).json({
      message: 'Livraison créée avec succès',
      delivery,
    });
  } catch (error) {
    console.error('[DeliveryController]', error);
    res.status(500).json({
      message: 'Erreur interne du serveur',
    });
  }
};

/**
 * Récupérer toutes les livraisons
 * @route   GET /deliveries
 * @desc    Récupère toutes les livraisons (avec filtres optionnels)
 * @access  Private (ADMIN, DRIVER)
 */
const getAllDeliveriesHandler = async (req, res) => {
  try {
    const { status, clientId, driverId } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const filters = {};
    if (status) filters.status = status;
    if (clientId) filters.clientId = clientId;
    if (driverId) filters.driverId = driverId;

    // Si l'utilisateur est un client, il ne voit que ses livraisons
    if (req.user.role === 'CLIENT') {
      filters.clientId = parseInt(req.user.userId, 10);
    }

    // Si l'utilisateur est un driver, il ne voit que ses livraisons assignées
    if (req.user.role === 'DRIVER') {
      filters.driverId = parseInt(req.user.userId, 10);
    }

    const result = await getAllDeliveries(filters, page, limit);

    res.status(200).json({
      deliveries: result.deliveries,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      limit: result.limit,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des livraisons:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des livraisons',
    });
  }
};

/**
 * Récupérer une livraison par ID
 * @route   GET /deliveries/:id
 * @desc    Récupère les détails d'une livraison spécifique
 * @access  Private
 */
const getDeliveryByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const delivery = await getDeliveryById(id);

    // Vérification des droits d'accès
    if (req.user.role === 'CLIENT' && delivery.clientId !== req.user.userId) {
      return res.status(403).json({
        message: 'Accès non autorisé',
      });
    }

    if (req.user.role === 'DRIVER' && delivery.driverId !== req.user.userId) {
      return res.status(403).json({
        message: 'Accès non autorisé',
      });
    }

    res.status(200).json({
      delivery,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la livraison:', error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    res.status(500).json({
      message: 'Erreur lors de la récupération de la livraison',
    });
  }
};

/**
 * Mettre à jour le statut d'une livraison
 * @route   PATCH /deliveries/:id/status
 * @desc    Met à jour le statut d'une livraison
 * @access  Private (DRIVER, ADMIN)
 */
const updateDeliveryStatusHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const delivery = await getDeliveryById(id);

    // Vérification des droits d'accès
    if (req.user.role === 'DRIVER' && delivery.driverId !== req.user.userId) {
      return res.status(403).json({
        message: 'Vous n\'êtes pas autorisé à modifier cette livraison',
      });
    }

    const updatedDelivery = await updateDeliveryStatus(id, status);

    res.status(200).json({
      message: 'Statut mis à jour avec succès',
      delivery: updatedDelivery,
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error.message, error.stack);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Statut invalide') {
      return res.status(400).json({
        message: 'Statut invalide',
      });
    }
    if (error.message && error.message.includes('Transition')) {
      return res.status(400).json({
        message: error.message,
      });
    }
    if (error.message === 'ID de livraison invalide') {
      return res.status(400).json({
        message: 'ID de livraison invalide',
      });
    }
    res.status(500).json({
      message: error.message || 'Erreur lors de la mise à jour du statut',
    });
  }
};

/**
 * Assigner un chauffeur à une livraison
 * @route   PATCH /deliveries/:id/assign
 * @desc    Assigne un chauffeur à une livraison
 * @access  Private (ADMIN)
 */
const assignDriverHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { driverId } = req.body;

    // Validation stricte du driverId
    if (!driverId) {
      return res.status(400).json({
        message: 'L\'ID du chauffeur est requis',
      });
    }

    if (typeof driverId !== 'string' || driverId.trim().length === 0) {
      return res.status(400).json({
        message: 'L\'ID du chauffeur doit être une chaîne non vide',
      });
    }

    const normalizedDriverId = driverId.trim();

    const updatedDelivery = await assignDriverToDelivery(id, normalizedDriverId);

    res.status(200).json({
      message: 'Chauffeur assigné avec succès',
      delivery: updatedDelivery,
    });
  } catch (error) {
    console.error('Erreur lors de l\'assignation du chauffeur:', error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Chauffeur invalide') {
      return res.status(400).json({
        message: 'Chauffeur invalide : l\'utilisateur n\'existe pas ou n\'est pas un chauffeur',
      });
    }
    if (error.message === 'Livraison déjà assignée') {
      return res.status(400).json({
        message: 'Cette livraison est déjà assignée à un chauffeur',
      });
    }
    if (error.message === 'Chauffeur déjà assigné à cette livraison') {
      return res.status(400).json({
        message: 'Ce chauffeur est déjà assigné à cette livraison',
      });
    }
    res.status(500).json({
      message: 'Erreur lors de l\'assignation du chauffeur',
    });
  }
};

/**
 * Annuler une livraison par le client
 * @route   PATCH /deliveries/:id/cancel
 * @desc    Annule une livraison si elle est encore annulable
 * @access  Private (CLIENT)
 */
const cancelDeliveryHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const delivery = await cancelDelivery(id, userId);

    res.status(200).json({
      message: 'Livraison annulée avec succès',
      delivery,
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Non autorisé') {
      return res.status(403).json({
        message: 'Non autorisé',
      });
    }
    if (error.message === 'Cette livraison ne peut plus être annulée') {
      return res.status(400).json({
        message: 'Cette livraison ne peut plus être annulée',
      });
    }
    res.status(500).json({
      message: 'Erreur lors de l\'annulation de la livraison',
    });
  }
};
/**
 * Mise à jour générique d'une livraison
 * @route   PATCH /deliveries/:id
 */
const updateDeliveryHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const delivery = await getDeliveryById(id);
    if (!delivery) {
      return res.status(404).json({ message: 'Livraison non trouvée' });
    }

    // Vérifier les droits d'accès
    if (req.user.role === 'CLIENT' && delivery.clientId !== req.user.userId) {
      return res.status(403).json({ message: 'Accès non autorisé' });
    }

    const updatedDelivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    res.status(200).json({ delivery: updatedDelivery });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour de la livraison' });
  }
};

/**
 * Récupérer la position du chauffeur pour une livraison
 * @route   GET /deliveries/:id/location
 * @access  Private
 */
const getDeliveryLocationHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return res.status(400).json({ message: 'ID invalide' });
    }
    const delivery = await prisma.delivery.findUnique({
      where: { id: numericId },
      select: {
        id: true,
        status: true,
        pickupLat: true,
        pickupLng: true,
        deliveryLat: true,
        deliveryLng: true,
        driver: {
          select: {
            currentLat: true,
            currentLng: true,
          },
        },
      },
    });
    if (!delivery) {
      return res.status(404).json({ message: 'Livraison non trouvée' });
    }
    res.json({ success: true, data: delivery });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération de la position' });
  }
};

/**
 * Upload d'image pour une livraison
 * @route   POST /deliveries/:id/image
 */
const uploadImageHandler = async (req, res) => {
  try {
    res.status(200).json({ url: 'https://via.placeholder.com/400' });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de l\'upload de l\'image' });
  }
};

/**
 * Récupérer l'historique des livraisons du client connecté
 * @route   GET /deliveries/history
 */
const getDeliveryHistoryHandler = async (req, res) => {
  try {
    const { status } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const filters = {};
    if (status) filters.status = status;

    // Filtrer par rôle
    if (req.user.role === 'CLIENT') {
      filters.clientId = parseInt(req.user.userId, 10);
    } else if (req.user.role === 'DRIVER') {
      filters.driverId = parseInt(req.user.userId, 10);
    }

    const result = await getAllDeliveries(filters, page, limit);
    res.status(200).json({
      deliveries: result.deliveries,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération de l\'historique' });
  }
};

module.exports = {
  createDeliveryHandler,
  getAllDeliveriesHandler,
  getDeliveryByIdHandler,
  updateDeliveryStatusHandler,
  cancelDeliveryHandler,
  assignDriverHandler,
  updateDeliveryHandler,
  uploadImageHandler,
  getDeliveryHistoryHandler,
  getDeliveryLocationHandler,
};
