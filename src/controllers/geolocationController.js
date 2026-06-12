/**
 * Contrôleur Geolocation
 * Gère les requêtes HTTP pour le géocodage
 */

const logger = require('../config/logger');
const geolocationService = require('../services/geolocationService');

const geocodeHandler = async (req, res) => {
  try {
    const { address } = req.body;
    if (!address) {
      return res.status(400).json({ message: 'Adresse requise' });
    }
    const result = await geolocationService.geocodeAddress(address);
    res.status(200).json(result);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors du géocodage' });
  }
};

const reverseGeocodeHandler = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({ message: 'Latitude et longitude requises' });
    }
    const result = await geolocationService.reverseGeocode(latitude, longitude);
    res.status(200).json(result);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors du géocodage inverse' });
  }
};

const calculateDistanceHandler = async (req, res) => {
  try {
    const { origin, destination } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ message: 'Origine et destination requises' });
    }
    const result = await geolocationService.calculateDistance(origin, destination);
    res.status(200).json(result);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors du calcul de distance' });
  }
};

const estimateTimeHandler = async (req, res) => {
  try {
    const { origin, destination } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ message: 'Origine et destination requises' });
    }
    const result = await geolocationService.estimateTime(origin, destination);
    res.status(200).json(result);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de l\'estimation du temps' });
  }
};

const searchAddressHandler = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim().length < 3) {
      return res.status(400).json({ error: 'Query must be at least 3 characters' });
    }
    const results = await geolocationService.searchAddress(query.trim());
    return res.json(results);
  } catch (error) {
    console.error('Search address error:', error);
    return res.status(500).json({ error: 'Address search failed' });
  }
};

module.exports = {
  geocodeHandler,
  reverseGeocodeHandler,
  calculateDistanceHandler,
  estimateTimeHandler,
  searchAddressHandler,
};