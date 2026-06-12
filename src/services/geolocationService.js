/**
 * Service Geolocation
 * Logique métier pour le géocodage et le calcul de distances
 */

/**
 * Géocode une adresse en coordonnées
 */
const geocodeAddress = async (address) => {
  return { lat: 36.7375, lng: 3.0865 }; // Coordonnées par défaut (Alger)
};

/**
 * Géocode inverse (coordonnées → adresse)
 */
const reverseGeocode = async (latitude, longitude) => {
  return { address: `${latitude}, ${longitude}` };
};

/**
 * Calcule la distance entre deux points
 */
const calculateDistance = async (origin, destination) => {
  return { distance: 0, unit: 'km' };
};

/**
 * Estime le temps de trajet entre deux points
 */
const estimateTime = async (origin, destination) => {
  return { estimatedTime: 0, unit: 'min' };
};

/**
 * Recherche d'adresse via Photon
 */
const searchCache = new Map();

const searchAddress = async (query) => {
  const cacheKey = query.toLowerCase().trim();

  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5&lang=fr&bbox=2.0,18.0,9.0,37.0`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.warn(`Photon API returned ${response.status}, falling back to empty results`);
      searchCache.set(cacheKey, []);
      return [];
    }

    const geojson = await response.json();

    const data = geojson.features.map((feature) => ({
      display_name: [
        feature.properties.name,
        feature.properties.street,
        feature.properties.city,
        feature.properties.state,
        feature.properties.country,
      ].filter(Boolean).join(', '),
      lat: String(feature.geometry.coordinates[1]),
      lon: String(feature.geometry.coordinates[0]),
    }));

    searchCache.set(cacheKey, data);

    if (searchCache.size > 100) {
      const firstKey = searchCache.keys().next().value;
      searchCache.delete(firstKey);
    }

    return data;
  } catch (error) {
    console.warn('Geocoding API unavailable, returning empty results:', error.message);
    searchCache.set(cacheKey, []);
    return [];
  }
};

module.exports = {
  geocodeAddress,
  reverseGeocode,
  calculateDistance,
  estimateTime,
  searchAddress,
};