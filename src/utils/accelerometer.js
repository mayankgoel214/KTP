import { Accelerometer } from 'expo-sensors';
import { SOS_CONFIG } from '../constants/Config';

/**
 * Accelerometer utility for shake detection (SilentSOS)
 */

let subscription = null;
let shakeCallback = null;

/**
 * Start monitoring for shake gestures
 */
export const startShakeDetection = (callback, threshold = SOS_CONFIG.shakeThreshold) => {
  shakeCallback = callback;

  // Set update interval (in milliseconds)
  Accelerometer.setUpdateInterval(100);

  let lastX = 0;
  let lastY = 0;
  let lastZ = 0;
  let lastTime = Date.now();

  subscription = Accelerometer.addListener((accelerometerData) => {
    const { x, y, z } = accelerometerData;
    const currentTime = Date.now();

    // Calculate time delta
    const timeDelta = currentTime - lastTime;

    if (timeDelta > 100) {
      // Calculate acceleration change
      const deltaX = Math.abs(x - lastX);
      const deltaY = Math.abs(y - lastY);
      const deltaZ = Math.abs(z - lastZ);

      const accelerationChange = deltaX + deltaY + deltaZ;

      // Check if shake threshold is exceeded
      if (accelerationChange > threshold) {
        console.log('Shake detected!', accelerationChange);
        if (shakeCallback) {
          shakeCallback();
        }
      }

      // Update last values
      lastX = x;
      lastY = y;
      lastZ = z;
      lastTime = currentTime;
    }
  });

  return subscription;
};

/**
 * Stop shake detection
 */
export const stopShakeDetection = () => {
  if (subscription) {
    subscription.remove();
    subscription = null;
    shakeCallback = null;
  }
};

/**
 * Check if accelerometer is available
 */
export const isAccelerometerAvailable = async () => {
  try {
    const isAvailable = await Accelerometer.isAvailableAsync();
    return isAvailable;
  } catch (error) {
    console.error('Error checking accelerometer:', error);
    return false;
  }
};

/**
 * Get current acceleration data
 */
export const getCurrentAcceleration = () => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Timeout getting acceleration data'));
    }, 1000);

    const sub = Accelerometer.addListener((data) => {
      clearTimeout(timeout);
      sub.remove();
      resolve(data);
    });
  });
};

/**
 * Detect if device is stationary
 */
export const isDeviceStationary = async (durationMs = 3000) => {
  const samples = [];
  const sampleInterval = 100;
  const numSamples = durationMs / sampleInterval;

  return new Promise((resolve) => {
    Accelerometer.setUpdateInterval(sampleInterval);

    const sub = Accelerometer.addListener((data) => {
      samples.push(data);

      if (samples.length >= numSamples) {
        sub.remove();

        // Calculate variance
        const variance = calculateVariance(samples);
        const threshold = 0.1; // Low variance = stationary

        resolve(variance < threshold);
      }
    });
  });
};

/**
 * Calculate variance of accelerometer data
 */
const calculateVariance = (samples) => {
  if (samples.length === 0) return 0;

  // Calculate mean
  const mean = {
    x: samples.reduce((sum, s) => sum + s.x, 0) / samples.length,
    y: samples.reduce((sum, s) => sum + s.y, 0) / samples.length,
    z: samples.reduce((sum, s) => sum + s.z, 0) / samples.length,
  };

  // Calculate variance
  const variance = samples.reduce((sum, s) => {
    const dx = s.x - mean.x;
    const dy = s.y - mean.y;
    const dz = s.z - mean.z;
    return sum + (dx * dx + dy * dy + dz * dz);
  }, 0) / samples.length;

  return variance;
};

/**
 * Detect sudden motion (for detecting falls or grabs)
 */
export const detectSuddenMotion = (callback, threshold = 20) => {
  let lastMagnitude = 0;

  const sub = Accelerometer.addListener((data) => {
    const magnitude = Math.sqrt(
      data.x * data.x + data.y * data.y + data.z * data.z
    );

    const change = Math.abs(magnitude - lastMagnitude);

    if (change > threshold) {
      console.log('Sudden motion detected!', change);
      if (callback) {
        callback(change);
      }
    }

    lastMagnitude = magnitude;
  });

  return sub;
};
