import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Heatmap, Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useLocation } from '../context/LocationContext';
import { getAllReports, generateHeatmapData } from '../services/storage/localReports';
import crimeData from '../data/crimeData.json';
import { hasMapsKey } from '../constants/Config';
import MissingKeyBanner from '../components/ui/MissingKeyBanner';
import MapPlaceholder from '../components/ui/MapPlaceholder';
import Card from '../components/ui/Card';

export default function HeatmapScreen() {
  const { currentLocation } = useLocation();
  const [reports, setReports] = useState([]);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showMarkers, setShowMarkers] = useState(false);
  const [loading, setLoading] = useState(true);

  const mapRegion = currentLocation || {
    latitude: 37.2296,
    longitude: -80.4139,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    try {
      const allReports = await getAllReports();
      // Combine with crime data incidents
      const combinedReports = [
        ...allReports,
        ...crimeData.recentIncidents.map(inc => ({
          ...inc,
          timestamp: inc.date,
        })),
      ];
      setReports(combinedReports);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // Convert reports to heatmap points
  const heatmapPoints = generateHeatmapData(reports);

  const getMarkerColor = (severity) => {
    switch (severity) {
      case 'high': return Colors.danger;
      case 'moderate': return Colors.moderate;
      case 'low': return Colors.warning;
      default: return Colors.textSecondary;
    }
  };

  const getReportIcon = (type) => {
    switch (type) {
      case 'harassment': return 'warning';
      case 'assault': return 'alert-circle';
      case 'suspicious_activity': return 'eye';
      case 'poor_lighting': return 'bulb-outline';
      case 'unsafe_area': return 'alert';
      default: return 'information-circle';
    }
  };

  return (
    <View style={styles.container}>
      {!hasMapsKey() && (
        <MissingKeyBanner
          feature="Google Maps"
          detail="The heatmap draws on map tiles, which need a Maps API key. Incident counts below are local and still accurate."
        />
      )}
      {!hasMapsKey() ? (
        <MapPlaceholder note="The incident counts and zone list below are local data and still accurate." />
      ) : (
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={mapRegion}
        showsUserLocation
      >
        {showHeatmap && heatmapPoints.length > 0 && (
          <Heatmap
            points={heatmapPoints}
            opacity={0.7}
            radius={50}
            maxIntensity={100}
            gradientSmoothing={10}
            gradient={{
              colors: ['rgba(16, 185, 129, 0.5)', 'rgba(245, 158, 11, 0.7)', 'rgba(239, 68, 68, 0.9)'],
              startPoints: [0.1, 0.5, 0.9],
              colorMapSize: 256,
            }}
          />
        )}

        {showMarkers && reports.map((report, index) => (
          <Marker
            key={`marker-${report.id || index}`}
            coordinate={{
              latitude: report.latitude,
              longitude: report.longitude,
            }}
            title={report.type?.replace('_', ' ').toUpperCase()}
            description={report.description}
          >
            <View style={[styles.marker, { backgroundColor: getMarkerColor(report.severity) }]}>
              <Ionicons
                name={getReportIcon(report.type)}
                size={18}
                color="#fff"
              />
            </View>
          </Marker>
        ))}
      </MapView>
      )}

      {/* Legend Card */}
      <View style={styles.legendContainer}>
        <Card elevated padding={false} style={styles.legendCard}>
          <View style={styles.legendHeader}>
            <Text style={styles.legendTitle}>Safety Heatmap</Text>
            {loading && <ActivityIndicator size="small" color={Colors.primary} />}
          </View>

          <View style={styles.legendItems}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.safest }]} />
              <Text style={styles.legendText}>Safe Areas</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.moderate }]} />
              <Text style={styles.legendText}>Moderate Risk</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.danger }]} />
              <Text style={styles.legendText}>High Risk</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, showHeatmap && styles.controlButtonActive]}
          onPress={() => setShowHeatmap(!showHeatmap)}
        >
          <Ionicons
            name={showHeatmap ? 'flame' : 'flame-outline'}
            size={22}
            color={showHeatmap ? '#fff' : Colors.primary}
          />
          <Text style={[styles.controlText, showHeatmap && styles.controlTextActive]}>
            Heatmap
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, showMarkers && styles.controlButtonActive]}
          onPress={() => setShowMarkers(!showMarkers)}
        >
          <Ionicons
            name={showMarkers ? 'location' : 'location-outline'}
            size={22}
            color={showMarkers ? '#fff' : Colors.primary}
          />
          <Text style={[styles.controlText, showMarkers && styles.controlTextActive]}>
            Reports
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={loadReports}
        >
          <Ionicons name="refresh" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Info Card */}
      <View style={styles.infoContainer}>
        <Card elevated style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="information-circle" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>
              Based on {reports.length} community reports
            </Text>
          </View>
          <Text style={styles.infoSubtext}>
            Help keep our community safe by reporting incidents
          </Text>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  marker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  legendContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
  },
  legendCard: {
    borderRadius: 12,
  },
  legendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  legendItems: {
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: Colors.text,
  },
  controls: {
    position: 'absolute',
    top: 140,
    right: 10,
    gap: 8,
  },
  controlButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  controlButtonActive: {
    backgroundColor: Colors.primary,
  },
  controlText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  controlTextActive: {
    color: '#fff',
  },
  infoContainer: {
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
  },
  infoCard: {
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  infoSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});
