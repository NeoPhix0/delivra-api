/**
 * Routes Geolocation
 * Définit les endpoints pour le géocodage
 */

const express = require('express');
const router = express.Router();
const {
  geocodeHandler,
  reverseGeocodeHandler,
  calculateDistanceHandler,
  estimateTimeHandler,
  searchAddressHandler,
} = require('../controllers/geolocationController');

/**
 * @route   POST /geocode
 * @desc    Géocodage d'adresse
 * @access  Public
 */
router.post('/', geocodeHandler);

/**
 * @route   POST /geocode/reverse
 * @desc    Géocodage inverse
 * @access  Public
 */
router.post('/reverse', reverseGeocodeHandler);

/**
 * @route   POST /geocode/distance
 * @desc    Calcul de distance
 * @access  Public
 */
router.post('/distance', calculateDistanceHandler);

/**
 * @route   POST /geocode/estimate-time
 * @desc    Estimation du temps
 * @access  Public
 */
router.post('/estimate-time', estimateTimeHandler);

/**
 * @route   POST /geocode/search
 * @desc    Recherche d'adresse via Nominatim
 * @access  Public
 */
router.post('/search', searchAddressHandler);

module.exports = router;