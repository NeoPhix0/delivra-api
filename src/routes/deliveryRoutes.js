/**
 * Routes Delivery
 * Définit les endpoints pour la gestion des livraisons
 */

const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/deliveryController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');
const {
  createDeliverySchema,
  updateStatusSchema,
} = require('../validators/deliveryValidator');

/**
 * @route   POST /deliveries
 * @desc    Créer une nouvelle livraison
 * @access  Private (CLIENT)
 */
router.post('/', authenticate, authorize('CLIENT'), validate(createDeliverySchema), createDeliveryHandler);

/**
 * @route   GET /deliveries
 * @desc    Récupérer toutes les livraisons
 * @access  Private (ADMIN, DRIVER, CLIENT)
 */
router.get('/', authenticate, getAllDeliveriesHandler);

/**
 * @route   GET /deliveries/history
 * @desc    Récupérer l'historique des livraisons
 * @access  Private
 * NOTE: doit être déclaré AVANT /:id
 */
router.get('/history', authenticate, getDeliveryHistoryHandler);

/**
 * @route   GET /deliveries/:id/location
 * @desc    Récupérer la position du chauffeur pour une livraison
 * @access  Private
 */
router.get('/:id/location', authenticate, getDeliveryLocationHandler);

/**
 * @route   GET /deliveries/:id
 * @desc    Récupérer une livraison par ID
 * @access  Private
 */
router.get('/:id', authenticate, getDeliveryByIdHandler);

/**
 * @route   PATCH /deliveries/:id
 * @desc    Mise à jour générique d'une livraison
 * @access  Private
 */
router.patch('/:id', authenticate, updateDeliveryHandler);

/**
 * @route   POST /deliveries/:id/image
 * @desc    Upload d'image pour une livraison
 * @access  Private (CLIENT)
 */
router.post('/:id/image', authenticate, authorize('CLIENT'), uploadImageHandler);

/**
 * @route   PATCH /deliveries/:id/status
 * @desc    Mettre à jour le statut d'une livraison
 * @access  Private (DRIVER, ADMIN)
 */
router.patch('/:id/status', authenticate, authorize('DRIVER', 'ADMIN'), validate(updateStatusSchema), updateDeliveryStatusHandler);

/**
 * @route   PATCH /deliveries/:id/cancel
 * @desc    Annuler une livraison (client uniquement)
 * @access  Private (CLIENT)
 */
router.patch('/:id/cancel', authenticate, authorize('CLIENT'), cancelDeliveryHandler);

/**
 * @route   PATCH /deliveries/:id/assign
 * @desc    Assigner un chauffeur à une livraison
 * @access  Private (ADMIN)
 */
router.patch('/:id/assign', authenticate, authorize('ADMIN'), assignDriverHandler);

module.exports = router;
