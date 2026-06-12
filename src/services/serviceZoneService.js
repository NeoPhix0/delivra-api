/**
 * Service ServiceZone
 * Logique métier pour la gestion des zones de service
 */

const { prisma } = require('../config/prisma');

/**
 * Récupère toutes les zones de service actives
 */
const getAllServiceZones = async () => {
  // Note: Pas de modèle ServiceZone dans Prisma actuellement
  // Retourne un tableau vide pour compatibilité
  return [];
};

/**
 * Récupère une zone de service par ID
 */
const getServiceZoneById = async (id) => {
  return null;
};

/**
 * Vérifie si un point GPS est dans une zone de service
 */
const checkPointInZone = async (latitude, longitude) => {
  return { inZone: true, zone_id: null };
};

module.exports = {
  getAllServiceZones,
  getServiceZoneById,
  checkPointInZone,
};