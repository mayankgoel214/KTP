import React, { createContext, useState, useContext, useEffect } from 'react';

const SafetyContext = createContext();

export const useSafety = () => {
  const context = useContext(SafetyContext);
  if (!context) {
    throw new Error('useSafety must be used within SafetyProvider');
  }
  return context;
};

export const SafetyProvider = ({ children }) => {
  const [activeRoute, setActiveRoute] = useState(null);
  const [routeAlternatives, setRouteAlternatives] = useState([]);
  const [safetyScore, setSafetyScore] = useState(null);
  const [isCheckInActive, setIsCheckInActive] = useState(false);
  const [lastCheckInTime, setLastCheckInTime] = useState(null);
  const [sosActive, setSosActive] = useState(false);
  const [nearestSafeSpace, setNearestSafeSpace] = useState(null);
  const [currentThreatLevel, setCurrentThreatLevel] = useState('none'); // none, low, medium, high

  // Start a journey with check-ins
  const startJourney = (route) => {
    setActiveRoute(route);
    setIsCheckInActive(true);
    setLastCheckInTime(new Date());
  };

  // Complete journey and stop check-ins
  const endJourney = () => {
    setActiveRoute(null);
    setIsCheckInActive(false);
    setLastCheckInTime(null);
  };

  // Manual check-in
  const checkIn = () => {
    setLastCheckInTime(new Date());
  };

  // Trigger SOS
  const triggerSOS = () => {
    setSosActive(true);
    setCurrentThreatLevel('high');
  };

  // Cancel SOS
  const cancelSOS = () => {
    setSosActive(false);
    setCurrentThreatLevel('none');
  };

  // Update route alternatives
  const updateRouteAlternatives = (alternatives) => {
    setRouteAlternatives(alternatives);
  };

  // Update safety score
  const updateSafetyScore = (score) => {
    setSafetyScore(score);
  };

  // Update nearest safe space
  const updateNearestSafeSpace = (safeSpace) => {
    setNearestSafeSpace(safeSpace);
  };

  // Set threat level
  const updateThreatLevel = (level) => {
    setCurrentThreatLevel(level);
  };

  // Auto check-in monitoring
  useEffect(() => {
    if (!isCheckInActive) return;

    const interval = setInterval(() => {
      const timeSinceLastCheckIn = new Date() - lastCheckInTime;
      const checkInInterval = 5 * 60 * 1000; // 5 minutes

      if (timeSinceLastCheckIn > checkInInterval) {
        // Trigger check-in reminder notification
        console.log('Check-in reminder needed');
        // This would trigger a notification in production
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [isCheckInActive, lastCheckInTime]);

  const value = {
    // State
    activeRoute,
    routeAlternatives,
    safetyScore,
    isCheckInActive,
    lastCheckInTime,
    sosActive,
    nearestSafeSpace,
    currentThreatLevel,

    // Actions
    startJourney,
    endJourney,
    checkIn,
    triggerSOS,
    cancelSOS,
    updateRouteAlternatives,
    updateSafetyScore,
    updateNearestSafeSpace,
    updateThreatLevel,
  };

  return <SafetyContext.Provider value={value}>{children}</SafetyContext.Provider>;
};
