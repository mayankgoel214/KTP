/**
 * GPS and Location Utility Functions
 */

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in meters
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

/**
 * Check if user is within a certain radius of a point
 */
export const isWithinRadius = (userLat, userLon, targetLat, targetLon, radiusMeters) => {
  const distance = calculateDistance(userLat, userLon, targetLat, targetLon);
  return distance <= radiusMeters;
};

/**
 * Find nearest point from a list of coordinates
 */
export const findNearestPoint = (userLat, userLon, points) => {
  if (!points || points.length === 0) return null;

  let nearest = points[0];
  let minDistance = calculateDistance(
    userLat,
    userLon,
    points[0].latitude,
    points[0].longitude
  );

  points.forEach((point) => {
    const distance = calculateDistance(
      userLat,
      userLon,
      point.latitude,
      point.longitude
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearest = point;
    }
  });

  return {
    point: nearest,
    distance: minDistance,
  };
};

/**
 * Calculate bearing between two points
 */
export const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const θ = Math.atan2(y, x);
  const bearing = ((θ * 180) / Math.PI + 360) % 360; // in degrees

  return bearing;
};

/**
 * Check if user has deviated from route
 */
export const hasDeviatedFromRoute = (currentLocation, routePath, thresholdMeters = 50) => {
  if (!currentLocation || !routePath || routePath.length === 0) {
    return false;
  }

  // Find closest point on route
  const { distance } = findNearestPoint(
    currentLocation.latitude,
    currentLocation.longitude,
    routePath
  );

  return distance > thresholdMeters;
};

/**
 * Format distance for display
 */
export const formatDistance = (meters) => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  } else {
    return `${(meters / 1000).toFixed(1)} km`;
  }
};

/**
 * Get cardinal direction from bearing
 */
export const getCardinalDirection = (bearing) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(bearing / 45) % 8;
  return directions[index];
};

/**
 * Calculate ETA based on distance and speed
 */
export const calculateETA = (distanceMeters, speedMetersPerSecond = 1.4) => {
  // Default walking speed: 1.4 m/s (about 5 km/h)
  const timeSeconds = distanceMeters / speedMetersPerSecond;
  const minutes = Math.round(timeSeconds / 60);

  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
};

/**
 * Get bounds for a set of coordinates (for map region)
 */
export const getBounds = (coordinates) => {
  if (!coordinates || coordinates.length === 0) return null;

  let minLat = coordinates[0].latitude;
  let maxLat = coordinates[0].latitude;
  let minLon = coordinates[0].longitude;
  let maxLon = coordinates[0].longitude;

  coordinates.forEach((coord) => {
    minLat = Math.min(minLat, coord.latitude);
    maxLat = Math.max(maxLat, coord.latitude);
    minLon = Math.min(minLon, coord.longitude);
    maxLon = Math.max(maxLon, coord.longitude);
  });

  return {
    north: maxLat,
    south: minLat,
    east: maxLon,
    west: minLon,
  };
};
