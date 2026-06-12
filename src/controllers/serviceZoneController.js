/**
 * Contrôleur ServiceZone
 * Gère les requêtes HTTP pour les zones de service
 */

const logger = require('../config/logger');
const serviceZoneService = require('../services/serviceZoneService');

const getServiceZonesHandler = async (req, res) => {
  try {
    const zones = await serviceZoneService.getAllServiceZones();
    res.status(200).json(zones);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des zones' });
  }
};

const getServiceZoneByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const zone = await serviceZoneService.getServiceZoneById(id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone non trouvée' });
    }
    res.status(200).json(zone);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération de la zone' });
  }
};

const checkPointHandler = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({ message: 'Latitude et longitude requises' });
    }
    const result = await serviceZoneService.checkPointInZone(latitude, longitude);
    res.status(200).json(result);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la vérification du point' });
  }
};

module.exports = {
  getServiceZonesHandler,
  getServiceZoneByIdHandler,
  checkPointHandler,
};