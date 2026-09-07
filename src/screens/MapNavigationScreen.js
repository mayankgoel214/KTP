import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useLocation } from '../context/LocationContext';
import { useSafety } from '../context/SafetyContext';
import { useUser } from '../context/UserContext';
import safeSpacesData from '../data/safeSpaces.json';
import { calculateSafetyScore } from '../services/safety/safetyScoring';
import { API_KEYS, hasMapsKey } from '../constants/Config';
import MissingKeyBanner from '../components/ui/MissingKeyBanner';
import MapPlaceholder from '../components/ui/MapPlaceholder';
import SafetyBadge from '../components/ui/SafetyBadge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function MapNavigationScreen() {
  const { currentLocation, startTracking } = useLocation();
  const { startJourney, updateSafetyScore } = useSafety();
  const { riskProfile } = useUser();
  const mapRef = useRef(null);

  const [destination, setDestination] = useState(null);
  const [destinationInput, setDestinationInput] = useState('');
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [showSafeSpaces, setShowSafeSpaces] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showQuickDestinations, setShowQuickDestinations] = useState(true);
  const sheetHeight = useRef(new Animated.Value(0)).current;

  const mapRegion = currentLocation || {
    latitude: 37.2296,
    longitude: -80.4139,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  // Quick destination suggestions
  const quickDestinations = [
    { name: 'Newman Library', latitude: 37.2299, longitude: -80.4186 },
    { name: 'Squires Student Center', latitude: 37.2297, longitude: -80.4189 },
    { name: 'VT Police', latitude: 37.2280, longitude: -80.4250 },
    { name: 'McComas Hall', latitude: 37.2244, longitude: -80.4211 },
  ];

  useEffect(() => {
    if (destination) {
      calculateRoutes();
      animateSheet(300);
    } else {
      animateSheet(0);
    }
  }, [destination]);

  const animateSheet = (toValue) => {
    Animated.spring(sheetHeight, {
      toValue,
      useNativeDriver: false,
      tension: 50,
      friction: 8,
    }).start();
  };

  const selectQuickDestination = (dest) => {
    setDestination(dest);
    setDestinationInput(dest.name);
    setShowQuickDestinations(false);

    // Fit map to show both points
    if (mapRef.current && currentLocation) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
          { latitude: dest.latitude, longitude: dest.longitude },
        ],
        {
          edgePadding: { top: 100, right: 50, bottom: 400, left: 50 },
          animated: true,
        }
      );
    }
  };

  const calculateRoutes = async () => {
    if (!currentLocation || !destination) return;

    setIsCalculating(true);

    try {
      // Generate mock routes with different paths
      const timeOfDay = new Date();
      const hour = timeOfDay.getHours();

      // Route 1: Most direct (simulated)
      const directRoute = {
        id: 'route1',
        name: 'Fastest Route',
        coordinates: generatePathCoordinates(currentLocation, destination, 'direct'),
        distance: calculateDistance(currentLocation, destination),
        duration: Math.ceil(calculateDistance(currentLocation, destination) / 70), // ~5 km/h walking
      };

      // Route 2: Well-lit route (simulated)
      const safestRoute = {
        id: 'route2',
        name: 'Safest Route',
        coordinates: generatePathCoordinates(currentLocation, destination, 'safe'),
        distance: calculateDistance(currentLocation, destination) * 1.15,
        duration: Math.ceil((calculateDistance(currentLocation, destination) * 1.15) / 70),
      };

      // Route 3: Balanced route
      const balancedRoute = {
        id: 'route3',
        name: 'Balanced Route',
        coordinates: generatePathCoordinates(currentLocation, destination, 'balanced'),
        distance: calculateDistance(currentLocation, destination) * 1.08,
        duration: Math.ceil((calculateDistance(currentLocation, destination) * 1.08) / 70),
      };

      // Calculate safety scores for each route
      const routesWithScores = await Promise.all([
        addSafetyScore(directRoute, timeOfDay, riskProfile),
        addSafetyScore(safestRoute, timeOfDay, riskProfile),
        addSafetyScore(balancedRoute, timeOfDay, riskProfile),
      ]);

      // Sort by safety score (for cautious users) or by duration (for confident users)
      const sortedRoutes = routesWithScores.sort((a, b) => {
        if (riskProfile === 'CAUTIOUS') {
          return b.safetyScore.overallScore - a.safetyScore.overallScore;
        } else if (riskProfile === 'CONFIDENT') {
          return a.duration - b.duration;
        }
        return (b.safetyScore.overallScore * 0.6 + (1 / a.duration) * 100 * 0.4) -
               (a.safetyScore.overallScore * 0.6 + (1 / b.duration) * 100 * 0.4);
      });

      setRoutes(sortedRoutes);
      setSelectedRoute(sortedRoutes[0]);
    } catch (error) {
      console.error('Error calculating routes:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const addSafetyScore = async (route, timeOfDay, riskProfile) => {
    const safetyScore = calculateSafetyScore({
      location: { latitude: route.coordinates[0].latitude, longitude: route.coordinates[0].longitude },
      timeOfDay,
      userRiskProfile: riskProfile,
      routeData: route,
    });

    return {
      ...route,
      safetyScore,
    };
  };

  const startNavigation = () => {
    if (!selectedRoute) return;

    startJourney(selectedRoute);
    startTracking();
    updateSafetyScore(selectedRoute.safetyScore);

    // Show navigation (in production, this would start turn-by-turn)
    alert(`Navigation started!\n\nRoute: ${selectedRoute.name}\nSafety Score: ${selectedRoute.safetyScore.overallScore}%\n\nStay safe!`);
  };

  const clearDestination = () => {
    setDestination(null);
    setDestinationInput('');
    setRoutes([]);
    setSelectedRoute(null);
    setShowQuickDestinations(true);
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Where do you want to go?"
          value={destinationInput}
          onChangeText={setDestinationInput}
          onFocus={() => setShowQuickDestinations(true)}
        />
        {destinationInput.length > 0 && (
          <TouchableOpacity onPress={clearDestination} style={styles.clearButton}>
            <Ionicons name="close-circle" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Quick Destinations */}
      {showQuickDestinations && !destination && (
        <View style={styles.quickDestinations}>
          <Text style={styles.quickTitle}>Quick Destinations</Text>
          {quickDestinations.map((dest, index) => (
            <TouchableOpacity
              key={index}
              style={styles.quickItem}
              onPress={() => selectQuickDestination(dest)}
            >
              <Ionicons name="location" size={20} color={Colors.primary} />
              <Text style={styles.quickItemText}>{dest.name}</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {!hasMapsKey() && (
        <MissingKeyBanner
          feature="Google Maps"
          detail="Map tiles and turn-by-turn directions need a Maps API key. Route safety scoring runs offline and is unaffected."
        />
      )}

      {/* Map. Not mounted at all without a key — see MapPlaceholder. */}
      {!hasMapsKey() ? (
        <MapPlaceholder note="Route scoring below is unaffected: it runs on local data, not on map tiles." />
      ) : (
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={mapRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {/* Safe Spaces Markers */}
        {showSafeSpaces && safeSpacesData.safeSpaces.map((space) => (
          <Marker
            key={space.id}
            coordinate={{
              latitude: space.latitude,
              longitude: space.longitude,
            }}
            title={space.name}
            description={space.description}
          >
            <View style={styles.safeSpaceMarker}>
              <Ionicons
                name={
                  space.type === 'police_station' ? 'shield' :
                  space.type === 'emergency_phone' ? 'call' :
                  'business'
                }
                size={20}
                color="#fff"
              />
            </View>
          </Marker>
        ))}

        {/* Destination Marker */}
        {destination && (
          <Marker
            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
            title={destination.name}
            pinColor={Colors.primary}
          />
        )}

        {/* Routes */}
        {routes.map((route, index) => (
          <Polyline
            key={route.id}
            coordinates={route.coordinates}
            strokeWidth={selectedRoute?.id === route.id ? 5 : 3}
            strokeColor={
              selectedRoute?.id === route.id
                ? Colors.primary
                : Colors.textSecondary + '60'
            }
            lineDashPattern={selectedRoute?.id === route.id ? [] : [10, 5]}
          />
        ))}
      </MapView>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setShowSafeSpaces(!showSafeSpaces)}
        >
          <Ionicons
            name={showSafeSpaces ? 'eye' : 'eye-off'}
            size={22}
            color={Colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Routes Bottom Sheet */}
      {destination && (
        <Animated.View style={[styles.bottomSheet, { height: sheetHeight }]}>
          <View style={styles.sheetHandle} />

          {isCalculating ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Calculating safe routes...</Text>
            </View>
          ) : routes.length > 0 ? (
            <>
              <Text style={styles.sheetTitle}>Choose Your Route</Text>
              <ScrollView style={styles.routesList} showsVerticalScrollIndicator={false}>
                {routes.map((route) => (
                  <TouchableOpacity
                    key={route.id}
                    style={[
                      styles.routeCard,
                      selectedRoute?.id === route.id && styles.routeCardSelected,
                    ]}
                    onPress={() => setSelectedRoute(route)}
                  >
                    <View style={styles.routeHeader}>
                      <Text style={styles.routeName}>{route.name}</Text>
                      <SafetyBadge
                        score={route.safetyScore.overallScore}
                        category={route.safetyScore.category}
                        size="small"
                      />
                    </View>

                    <View style={styles.routeDetails}>
                      <View style={styles.routeDetail}>
                        <Ionicons name="walk" size={16} color={Colors.textSecondary} />
                        <Text style={styles.routeDetailText}>{route.duration} min</Text>
                      </View>
                      <View style={styles.routeDetail}>
                        <Ionicons name="navigate" size={16} color={Colors.textSecondary} />
                        <Text style={styles.routeDetailText}>
                          {(route.distance / 1000).toFixed(1)} km
                        </Text>
                      </View>
                    </View>

                    {selectedRoute?.id === route.id && route.safetyScore.recommendations.length > 0 && (
                      <View style={styles.recommendations}>
                        {route.safetyScore.recommendations.slice(0, 2).map((rec, index) => (
                          <View key={index} style={styles.recommendation}>
                            <Ionicons name="information-circle" size={14} color={Colors.warning} />
                            <Text style={styles.recommendationText}>{rec}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.sheetActions}>
                <Button
                  title="Start Navigation"
                  onPress={startNavigation}
                  icon="navigate"
                  disabled={!selectedRoute}
                />
              </View>
            </>
          ) : null}
        </Animated.View>
      )}
    </View>
  );
}

// Helper functions
const calculateDistance = (from, to) => {
  const R = 6371e3;
  const φ1 = (from.latitude * Math.PI) / 180;
  const φ2 = (to.latitude * Math.PI) / 180;
  const Δφ = ((to.latitude - from.latitude) * Math.PI) / 180;
  const Δλ = ((to.longitude - from.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const generatePathCoordinates = (start, end, type) => {
  const steps = 20;
  const path = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let lat, lng;

    if (type === 'direct') {
      lat = start.latitude + (end.latitude - start.latitude) * t;
      lng = start.longitude + (end.longitude - start.longitude) * t;
    } else if (type === 'safe') {
      // Add slight curve for "safer" route
      const curve = Math.sin(t * Math.PI) * 0.002;
      lat = start.latitude + (end.latitude - start.latitude) * t + curve;
      lng = start.longitude + (end.longitude - start.longitude) * t - curve;
    } else {
      // Balanced route with smaller curve
      const curve = Math.sin(t * Math.PI) * 0.001;
      lat = start.latitude + (end.latitude - start.latitude) * t - curve;
      lng = start.longitude + (end.longitude - start.longitude) * t + curve;
    }

    path.push({ latitude: lat, longitude: lng });
  }

  return path;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  clearButton: {
    padding: 4,
  },
  quickDestinations: {
    position: 'absolute',
    top: 70,
    left: 10,
    right: 10,
    zIndex: 9,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  quickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  quickItemText: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    marginLeft: 10,
  },
  map: {
    flex: 1,
  },
  safeSpaceMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  controls: {
    position: 'absolute',
    top: 70,
    right: 10,
    zIndex: 8,
  },
  controlButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 10,
  },
  routesList: {
    maxHeight: 200,
    paddingHorizontal: 20,
  },
  routeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  routeCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  routeDetails: {
    flexDirection: 'row',
    gap: 20,
  },
  routeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  routeDetailText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  recommendations: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  recommendation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
    gap: 6,
  },
  recommendationText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  sheetActions: {
    padding: 20,
    paddingTop: 10,
  },
});
