import React, { createContext, useState, useContext, useEffect } from 'react';
import * as Location from 'expo-location';
import { DEFAULT_LOCATION } from '../constants/Config';

const LocationContext = createContext();

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within LocationProvider');
  }
  return context;
};

export const LocationProvider = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [locationSubscription, setLocationSubscription] = useState(null);
  const [heading, setHeading] = useState(0);

  useEffect(() => {
    requestLocationPermission();
    return () => {
      stopTracking();
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();

      if (foregroundStatus === 'granted') {
        setLocationPermission('granted');
        getCurrentLocation();

        // Request background permission for safety tracking (works in production builds)
        try {
          const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
          if (backgroundStatus === 'granted') {
            console.log('Background location permission granted');
          }
        } catch (bgError) {
          // Expected in Expo Go - background location works in production builds
          console.log('Background location not available (expected in Expo Go)');
        }
      } else {
        setLocationPermission('denied');
        // Use default VT location
        setCurrentLocation(DEFAULT_LOCATION);
      }
    } catch (error) {
      // Location permissions work in production - Expo Go has limitations
      console.log('Location permission error (expected in Expo Go):', error.message);
      setLocationPermission('denied');
      setCurrentLocation(DEFAULT_LOCATION);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      // Get heading if available
      if (location.coords.heading !== undefined) {
        setHeading(location.coords.heading);
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      setCurrentLocation(DEFAULT_LOCATION);
    }
  };

  const startTracking = async () => {
    if (locationPermission !== 'granted') {
      console.log('Location permission not granted');
      return;
    }

    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Or when moved 10 meters
        },
        (location) => {
          setCurrentLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });

          if (location.coords.heading !== undefined) {
            setHeading(location.coords.heading);
          }
        }
      );

      setLocationSubscription(subscription);
      setIsTracking(true);
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  };

  const stopTracking = () => {
    if (locationSubscription) {
      locationSubscription.remove();
      setLocationSubscription(null);
      setIsTracking(false);
    }
  };

  const getDistanceToPoint = (destination) => {
    if (!currentLocation) return null;

    const R = 6371e3; // Earth radius in meters
    const φ1 = currentLocation.latitude * Math.PI / 180;
    const φ2 = destination.latitude * Math.PI / 180;
    const Δφ = (destination.latitude - currentLocation.latitude) * Math.PI / 180;
    const Δλ = (destination.longitude - currentLocation.longitude) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  const value = {
    currentLocation,
    locationPermission,
    isTracking,
    heading,
    requestLocationPermission,
    getCurrentLocation,
    startTracking,
    stopTracking,
    getDistanceToPoint,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};
