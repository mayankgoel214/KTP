import {
  SAFETY_WEIGHTS,
  TIME_MULTIPLIERS,
  RISK_PROFILE_WEIGHTS,
  SAFETY_THRESHOLDS,
  WEATHER_IMPACT,
  CROWD_DENSITY_SCORE,
} from '../../constants/SafetyWeights';
import crimeData from '../../data/crimeData.json';

/**
 * Calculate comprehensive safety score for a route or location
 * Returns a score from 0-100
 */
export const calculateSafetyScore = (params) => {
  const {
    location,
    timeOfDay,
    weather = 'CLEAR',
    crowdDensity = 'MODERATE',
    userRiskProfile = 'MODERATE',
    routeData = {},
  } = params;

  let baseScore = 100;

  // 1. Static Factors
  const lightingScore = calculateLightingScore(location, routeData);
  const crimeScore = calculateCrimeScore(location);
  const safeSpaceScore = calculateSafeSpaceProximity(location);
  const cameraScore = 50; // Placeholder - would integrate with camera database
  const pathWidthScore = calculatePathWidth(routeData);
  const userReportScore = 70; // Placeholder - would integrate with user reports

  // 2. Dynamic Factors
  const timeScore = calculateTimeScore(timeOfDay);
  const crowdScore = CROWD_DENSITY_SCORE[crowdDensity] || 60;
  const weatherScore = 100 - ((WEATHER_IMPACT[weather] - 1) * 100);
  const incidentScore = 80; // Placeholder - would integrate with live incident data

  // 3. Weighted calculation
  const weightedScore =
    (lightingScore * SAFETY_WEIGHTS.lighting) +
    (crimeScore * SAFETY_WEIGHTS.crimeHistory) +
    (safeSpaceScore * SAFETY_WEIGHTS.safeSpaceProximity) +
    (cameraScore * SAFETY_WEIGHTS.cameraPresence) +
    (pathWidthScore * SAFETY_WEIGHTS.pathWidth) +
    (userReportScore * SAFETY_WEIGHTS.userReports) +
    (timeScore * SAFETY_WEIGHTS.timeOfDay) +
    (crowdScore * SAFETY_WEIGHTS.crowdDensity) +
    (weatherScore * SAFETY_WEIGHTS.weather) +
    (incidentScore * SAFETY_WEIGHTS.liveIncidents);

  // 4. Apply user risk profile adjustments
  const profileAdjustedScore = applyRiskProfileAdjustment(
    weightedScore,
    userRiskProfile,
    {
      lightingScore,
      crowdScore,
      pathWidthScore,
    }
  );

  // Ensure score is between 0-100
  const finalScore = Math.max(0, Math.min(100, Math.round(profileAdjustedScore)));

  return {
    overallScore: finalScore,
    category: getSafetyCategory(finalScore),
    breakdown: {
      lighting: Math.round(lightingScore),
      crime: Math.round(crimeScore),
      safeSpaces: Math.round(safeSpaceScore),
      time: Math.round(timeScore),
      crowd: Math.round(crowdScore),
      weather: Math.round(weatherScore),
    },
    recommendations: getRecommendations(finalScore, params),
  };
};

/**
 * Calculate lighting score based on location and time
 */
const calculateLightingScore = (location, routeData) => {
  // Check against street lighting data
  const streetData = crimeData.streetLighting.find(
    street => routeData.streets?.includes(street.street)
  );

  if (streetData) {
    return streetData.score;
  }

  // Default based on zone
  const zone = findZoneForLocation(location);
  if (zone) {
    switch (zone.lighting) {
      case 'excellent': return 95;
      case 'good': return 75;
      case 'moderate': return 55;
      case 'poor': return 30;
      default: return 50;
    }
  }

  return 50; // Default
};

/**
 * Calculate crime score based on historical data
 */
const calculateCrimeScore = (location) => {
  const zone = findZoneForLocation(location);

  if (zone) {
    return zone.safetyScore;
  }

  return 60; // Default moderate safety
};

/**
 * Calculate proximity to safe spaces
 */
const calculateSafeSpaceProximity = (location) => {
  // This would calculate distance to nearest safe space
  // For now, return a moderate score
  // In production, this would use actual distance calculations
  return 70;
};

/**
 * Calculate path width score (avoiding narrow alleys)
 */
const calculatePathWidth = (routeData) => {
  if (routeData.hasNarrowPaths) return 30;
  if (routeData.hasWideStreets) return 90;
  return 70; // Default
};

/**
 * Calculate time-of-day score
 */
const calculateTimeScore = (timeOfDay) => {
  const hour = new Date(timeOfDay || Date.now()).getHours();

  if (hour >= 6 && hour < 18) {
    // Daytime (6 AM - 6 PM)
    return 100 / TIME_MULTIPLIERS.DAYTIME;
  } else if (hour >= 18 && hour < 22) {
    // Evening (6 PM - 10 PM)
    return 100 / TIME_MULTIPLIERS.EVENING;
  } else if (hour >= 22 || hour < 2) {
    // Night (10 PM - 2 AM)
    return 100 / TIME_MULTIPLIERS.NIGHT;
  } else {
    // Late night (2 AM - 6 AM)
    return 100 / TIME_MULTIPLIERS.LATE_NIGHT;
  }
};

/**
 * Apply user risk profile adjustments
 */
const applyRiskProfileAdjustment = (score, profile, factors) => {
  const weights = RISK_PROFILE_WEIGHTS[profile] || RISK_PROFILE_WEIGHTS.MODERATE;

  let adjustment = 0;

  // Adjust for lighting preference
  if (factors.lightingScore < 60) {
    adjustment -= (60 - factors.lightingScore) * 0.1 * weights.preferWellLit;
  }

  // Adjust for crowd preference
  if (factors.crowdScore < 50) {
    adjustment -= (50 - factors.crowdScore) * 0.1 * weights.preferCrowded;
  }

  // Adjust for isolated areas
  if (factors.pathWidthScore < 50) {
    adjustment -= (50 - factors.pathWidthScore) * 0.1 * weights.avoidIsolated;
  }

  return score + adjustment;
};

/**
 * Get safety category based on score
 */
const getSafetyCategory = (score) => {
  if (score >= SAFETY_THRESHOLDS.SAFE) return 'SAFE';
  if (score >= SAFETY_THRESHOLDS.MODERATE) return 'MODERATE';
  return 'DANGER';
};

/**
 * Get safety recommendations based on score
 */
const getRecommendations = (score, params) => {
  const recommendations = [];

  if (score < 70) {
    recommendations.push('Consider taking an alternative route');
  }

  if (params.timeOfDay && new Date(params.timeOfDay).getHours() >= 22) {
    recommendations.push('It\'s late - consider calling campus escort service');
  }

  if (score < 50) {
    recommendations.push('High risk route - strongly recommend alternative');
    recommendations.push('Stay alert and keep phone accessible');
  }

  if (params.weather !== 'CLEAR') {
    recommendations.push('Reduced visibility - extra caution advised');
  }

  return recommendations;
};

/**
 * Find zone for given location
 */
const findZoneForLocation = (location) => {
  if (!location) return null;

  return crimeData.zones.find(zone => {
    return (
      location.latitude <= zone.bounds.north &&
      location.latitude >= zone.bounds.south &&
      location.longitude <= zone.bounds.east &&
      location.longitude >= zone.bounds.west
    );
  });
};

/**
 * Compare multiple routes and rank by safety
 */
export const compareRoutes = (routes, context) => {
  const scoredRoutes = routes.map(route => {
    const score = calculateSafetyScore({
      ...context,
      routeData: route,
      location: route.waypoints?.[0] || context.location,
    });

    return {
      ...route,
      safetyScore: score,
    };
  });

  // Sort by safety score descending
  return scoredRoutes.sort((a, b) => b.safetyScore.overallScore - a.safetyScore.overallScore);
};
