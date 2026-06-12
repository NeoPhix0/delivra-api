/**
 * Routes ServiceZone
 * Définit les endpoints pour les zones de service
 */

const express = require('express');
const router = express.Router();
const {
  getServiceZonesHandler,
  getServiceZoneByIdHandler,
  checkPointHandler,
} = require('../controllers/serviceZoneController');

/**
 * @route   GET /service-zones
 * @desc    Liste des zones de service
 * @access  Public
 */
router.get('/', getServiceZonesHandler);

/**
 * @route   GET /service-zones/:id
 * @desc    Détail d'une zone de service
 * @access  Public
 */
router.get('/:id', getServiceZoneByIdHandler);

/**
 * @route   POST /service-zones/check-point
 * @desc    Vérifier si un point est dans une zone
 * @access  Public
 */
router.post('/check-point', checkPointHandler);

module.exports = router;