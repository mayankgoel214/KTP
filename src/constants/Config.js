import {
  OPENAI_API_KEY,
  GOOGLE_MAPS_API_KEY,
} from '@env';

// Keys come from .env (see .env.example) and are never committed. Two live
// keys were hardcoded here until 2026-09-07; both are burned — see README.
export const API_KEYS = {
  OPENAI: OPENAI_API_KEY || '',
  GOOGLE_MAPS: GOOGLE_MAPS_API_KEY || '',
};

// A feature whose key is missing says so in the UI rather than failing quietly.
export const hasOpenAIKey = () => API_KEYS.OPENAI.length > 0;
export const hasMapsKey = () => API_KEYS.GOOGLE_MAPS.length > 0;

// VT Campus Default Location
export const DEFAULT_LOCATION = {
  latitude: 37.2296,
  longitude: -80.4139,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
  name: 'Virginia Tech Campus',
};

// Check-in & Monitoring Settings
export const CHECK_IN_CONFIG = {
  intervalMinutes: 5,                    // Check-in every 5 minutes
  deviationThresholdMeters: 100,         // Alert if 100m off route
  stationaryTimeoutSeconds: 60,          // Alert if stopped for 1 min
  speedDropThresholdPercent: 50,         // Alert if speed drops 50%
};

// SOS Configuration
export const SOS_CONFIG = {
  shakeThreshold: 15,                    // Accelerometer sensitivity
  photoIntervalSeconds: 10,              // Capture photo every 10s
  audioRecordingSeconds: 5,              // 5s audio clip
  autoResponseTimeoutSeconds: 5,         // Time to respond before auto-trigger
};

// OpenAI Configuration
export const OPENAI_CONFIG = {
  model: 'gpt-4o-mini',
  temperature: 0.7,
  maxTokens: 500,
  systemPrompt: `You are HerGuardian AI, a safety advisor for women. You provide:
- Real-time safety advice based on location and time
- Emergency guidance and de-escalation strategies
- Empowering, calm, and direct responses
- VT campus-specific knowledge
Keep responses concise and actionable.`,
};

// Map Configuration
export const MAP_CONFIG = {
  updateIntervalSeconds: 5,
  maxRouteAlternatives: 3,
  safeSpaceRadiusMeters: 500,
};
