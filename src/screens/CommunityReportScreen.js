import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useLocation } from '../context/LocationContext';
import { submitSafetyReport, REPORT_TYPES } from '../services/storage/localReports';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function CommunityReportScreen({ navigation }) {
  const { currentLocation } = useLocation();
  const [selectedType, setSelectedType] = useState(null);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reportTypes = [
    { type: REPORT_TYPES.HARASSMENT, label: 'Harassment', icon: 'warning', color: Colors.danger },
    { type: REPORT_TYPES.STALKING, label: 'Stalking', icon: 'eye', color: Colors.danger },
    { type: REPORT_TYPES.SUSPICIOUS_ACTIVITY, label: 'Suspicious Activity', icon: 'alert-circle', color: Colors.moderate },
    { type: REPORT_TYPES.POOR_LIGHTING, label: 'Poor Lighting', icon: 'bulb-outline', color: Colors.warning },
    { type: REPORT_TYPES.UNSAFE_AREA, label: 'Unsafe Area', icon: 'location', color: Colors.moderate },
    { type: REPORT_TYPES.OTHER, label: 'Other', icon: 'information-circle', color: Colors.textSecondary },
  ];

  const handleSubmit = async () => {
    if (!selectedType) {
      Alert.alert('Select Type', 'Please select what type of concern you want to report');
      return;
    }

    if (!currentLocation) {
      Alert.alert('Location Required', 'Please enable location services to submit a report');
      return;
    }

    setIsSubmitting(true);

    const result = await submitSafetyReport({
      type: selectedType,
      description: description.trim(),
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
    });

    setIsSubmitting(false);

    if (result.success) {
      Alert.alert(
        'Report Submitted',
        'Thank you for helping keep our community safe!',
        [{ text: 'OK', onPress: () => {
          setSelectedType(null);
          setDescription('');
        }}]
      );
    } else {
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Ionicons name="megaphone" size={40} color="#fff" />
        <Text style={styles.headerTitle}>Report Safety Concern</Text>
        <Text style={styles.headerSubtitle}>
          Your report helps make VT campus safer for everyone
        </Text>
      </LinearGradient>

      {/* Report Type Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What happened?</Text>
        <Text style={styles.sectionSubtitle}>Select the type of concern</Text>

        <View style={styles.typesGrid}>
          {reportTypes.map((item) => (
            <TouchableOpacity
              key={item.type}
              style={[
                styles.typeCard,
                selectedType === item.type && styles.typeCardSelected,
              ]}
              onPress={() => setSelectedType(item.type)}
              activeOpacity={0.7}
            >
              <View style={[styles.typeIconContainer, { backgroundColor: item.color + '20' }]}>
                <Ionicons
                  name={item.icon}
                  size={28}
                  color={selectedType === item.type ? item.color : Colors.textSecondary}
                />
              </View>
              <Text
                style={[
                  styles.typeLabel,
                  selectedType === item.type && { color: item.color, fontWeight: '600' },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add Details (Optional)</Text>
        <Text style={styles.sectionSubtitle}>
          Help others understand what happened
        </Text>

        <Card elevated>
          <TextInput
            style={styles.textArea}
            placeholder="Describe what happened, when, and any other relevant details..."
            placeholderTextColor={Colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </Card>
      </View>

      {/* Location Info */}
      {currentLocation && (
        <View style={styles.section}>
          <Card elevated style={styles.locationCard}>
            <View style={styles.locationHeader}>
              <Ionicons name="location" size={20} color={Colors.primary} />
              <Text style={styles.locationText}>Report will include your current location</Text>
            </View>
            <Text style={styles.locationSubtext}>
              This helps identify problem areas on campus
            </Text>
          </Card>
        </View>
      )}

      {/* Submit Button */}
      <View style={styles.section}>
        <Button
          title="Submit Report"
          onPress={handleSubmit}
          icon="paper-plane"
          loading={isSubmitting}
          disabled={!selectedType || !currentLocation}
          size="large"
        />

        <TouchableOpacity
          style={styles.viewMapButton}
          onPress={() => navigation.navigate('Heatmap')}
        >
          <Ionicons name="flame-outline" size={20} color={Colors.primary} />
          <Text style={styles.viewMapText}>View Safety Heatmap</Text>
        </TouchableOpacity>
      </View>

      {/* Info Section */}
      <View style={styles.section}>
        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="shield-checkmark" size={24} color={Colors.primary} />
            <Text style={styles.infoTitle}>Your Privacy Matters</Text>
          </View>
          <Text style={styles.infoText}>
            Reports are anonymous and only include location data. Your personal information is never shared.
          </Text>
        </Card>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 30,
    alignItems: 'center',
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 15,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  typesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  typeCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  typeCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  typeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeLabel: {
    fontSize: 13,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 18,
  },
  textArea: {
    minHeight: 120,
    fontSize: 15,
    color: Colors.text,
  },
  locationCard: {
    backgroundColor: Colors.primary + '10',
    borderColor: Colors.primary + '30',
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  locationSubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  viewMapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    marginTop: 12,
    gap: 8,
  },
  viewMapText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: Colors.surface,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 12,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
