// Safety Scoring Algorithm Weights
// Total weight should sum to 1.0 for normalized scoring

export const SAFETY_WEIGHTS = {
  // Static Factors (60% total)
  lighting: 0.20,              // Street lighting quality
  crimeHistory: 0.15,          // Historical crime data
  safeSpaceProximity: 0.10,    // Distance to safe spaces
  cameraPresence: 0.05,        // Surveillance camera density
  pathWidth: 0.05,             // Avoiding narrow alleys
  userReports: 0.05,           // Community safety reports

  // Dynamic Factors (40% total)
  timeOfDay: 0.15,             // Night = higher risk
  crowdDensity: 0.10,          // More people = safer
  weather: 0.05,               // Rain/fog reduces visibility
  liveIncidents: 0.10,         // Real-time incidents nearby
};

// Time-based multipliers
export const TIME_MULTIPLIERS = {
  DAYTIME: 1.0,      // 6 AM - 6 PM
  EVENING: 1.2,      // 6 PM - 10 PM
  NIGHT: 1.5,        // 10 PM - 2 AM
  LATE_NIGHT: 1.8,   // 2 AM - 6 AM
};

// User Risk Profile Adjustments
export const RISK_PROFILE_WEIGHTS = {
  CAUTIOUS: {
    preferWellLit: 1.5,
    preferCrowded: 1.4,
    avoidIsolated: 1.6,
  },
  MODERATE: {
    preferWellLit: 1.2,
    preferCrowded: 1.1,
    avoidIsolated: 1.3,
  },
  CONFIDENT: {
    preferWellLit: 1.0,
    preferCrowded: 1.0,
    avoidIsolated: 1.1,
  },
};

// Safety Score Thresholds
export const SAFETY_THRESHOLDS = {
  SAFE: 70,        // Score >= 70: Green (Safe)
  MODERATE: 40,    // Score 40-69: Orange (Moderate)
  DANGER: 0,       // Score < 40: Red (Dangerous)
};

// Weather impact factors
export const WEATHER_IMPACT = {
  CLEAR: 1.0,
  CLOUDY: 1.05,
  RAIN: 1.15,
  HEAVY_RAIN: 1.25,
  FOG: 1.30,
};

// Crowd density scoring
export const CROWD_DENSITY_SCORE = {
  VERY_CROWDED: 100,   // Very safe
  CROWDED: 80,
  MODERATE: 60,
  SPARSE: 40,
  EMPTY: 20,           // Less safe
};
