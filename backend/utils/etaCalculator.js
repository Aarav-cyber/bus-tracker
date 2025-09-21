/**
 * ETA Calculator utility for transport tracking
 */

// Earth's radius in kilometers
const EARTH_RADIUS = 6371;

/**
 * Calculate distance between two geographic points using Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lng1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lng2 - Longitude of second point
 * @returns {number} Distance in kilometers
 */
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS * c;
};

/**
 * Convert degrees to radians
 * @param {number} degrees
 * @returns {number} Radians
 */
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Calculate ETA based on current location, destination, and average speed
 * @param {Object} currentLocation - { lat, lng }
 * @param {Object} destination - { lat, lng }
 * @param {number} averageSpeed - Average speed in km/h (default: 30)
 * @returns {Object} { distance, eta, etaMinutes }
 */
const calculateETA = (currentLocation, destination, averageSpeed = 30) => {
  if (!currentLocation || !destination) {
    return {
      distance: 0,
      eta: null,
      etaMinutes: null
    };
  }

  const distance = calculateDistance(
    currentLocation.lat,
    currentLocation.lng,
    destination.lat,
    destination.lng
  );

  // ETA in hours
  const etaHours = distance / averageSpeed;
  // Convert to minutes
  const etaMinutes = Math.round(etaHours * 60);

  return {
    distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
    eta: etaHours,
    etaMinutes
  };
};

/**
 * Find nearest stop to current location
 * @param {Object} currentLocation - { lat, lng }
 * @param {Array} stops - Array of stop objects with lat, lng
 * @returns {Object} Nearest stop with distance
 */
const findNearestStop = (currentLocation, stops) => {
  if (!currentLocation || !stops || stops.length === 0) {
    return null;
  }

  let nearestStop = null;
  let minDistance = Infinity;

  stops.forEach((stop, index) => {
    const distance = calculateDistance(
      currentLocation.lat,
      currentLocation.lng,
      stop.lat,
      stop.lng
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestStop = {
        ...stop,
        index,
        distance: Math.round(distance * 100) / 100
      };
    }
  });

  return nearestStop;
};

/**
 * Calculate route progress as percentage
 * @param {Object} currentLocation - { lat, lng }
 * @param {Array} routeStops - Array of route stops
 * @returns {number} Progress percentage (0-100)
 */
const calculateRouteProgress = (currentLocation, routeStops) => {
  if (!currentLocation || !routeStops || routeStops.length < 2) {
    return 0;
  }

  const nearestStop = findNearestStop(currentLocation, routeStops);
  if (!nearestStop) {
    return 0;
  }

  // Simple progress calculation based on nearest stop index
  const progress = (nearestStop.index / (routeStops.length - 1)) * 100;
  return Math.min(100, Math.max(0, Math.round(progress)));
};

module.exports = {
  calculateDistance,
  calculateETA,
  findNearestStop,
  calculateRouteProgress
};