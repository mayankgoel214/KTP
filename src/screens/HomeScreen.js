import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useLocation } from '../context/LocationContext';
import { useSafety } from '../context/SafetyContext';
import { useUser } from '../context/UserContext';
import { startShakeDetection, stopShakeDetection } from '../utils/accelerometer';
import { triggerSOS } from '../services/sos/emergencyService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export default function HomeScreen({ navigation }) {
  const { currentLocation } = useLocation();
  const { sosActive, triggerSOS: setSOS, cancelSOS } = useSafety();
  const { emergencyContacts } = useUser();
  const [shakeEnabled, setShakeEnabled] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    // Setup shake detection for SilentSOS
    if (shakeEnabled) {
      startShakeDetection(handleShakeDetected);
    }

    return () => {
      stopShakeDetection();
    };
  }, [shakeEnabled]);

  useEffect(() => {
    // Pulse animation for SOS button
    if (sosActive) {
      const interval = setInterval(() => {
        setPulse(p => !p);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [sosActive]);

  const handleShakeDetected = () => {
    Alert.alert(
      'SOS Shake Detected',
      'Trigger emergency alert?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Trigger SOS', onPress: handleSOSTrigger, style: 'destructive' },
      ],
      { cancelable: true }
    );
  };

  const handleSOSTrigger = async () => {
    if (emergencyContacts.length === 0) {
      Alert.alert(
        'No Emergency Contacts',
        'Please add emergency contacts before using SOS',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Contacts', onPress: () => navigation.navigate('EmergencyContacts') },
        ]
      );
      return;
    }

    setSOS();

    const result = await triggerSOS({
      location: currentLocation,
      emergencyContacts,
      reason: 'Manual SOS trigger from app',
    });

    if (result.success) {
      Alert.alert('SOS Sent', 'Emergency contacts have been notified');
    } else {
      Alert.alert('SOS Not Sent', result.message || 'Failed to send SOS alert');
    }
  };

  const handleSOSCancel = () => {
    Alert.alert(
      'Cancel SOS',
      'Are you sure you want to cancel the emergency alert?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: cancelSOS },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Hey there!</Text>
          <Text style={styles.title}>Stay Safe</Text>
          <Text style={styles.subtitle}>Your AI-powered safety companion</Text>
        </View>
      </LinearGradient>

      {/* SOS Button */}
      <View style={styles.sosContainer}>
        <TouchableOpacity
          style={[styles.sosButton, sosActive && styles.sosButtonActive, pulse && styles.sosButtonPulse]}
          onPress={sosActive ? handleSOSCancel : handleSOSTrigger}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={sosActive ? [Colors.success, '#059669'] : [Colors.emergency, Colors.emergencyDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.sosGradient}
          >
            <View style={styles.sosIconContainer}>
              <Ionicons
                name={sosActive ? 'checkmark-circle' : 'alert-circle'}
                size={70}
                color="#fff"
              />
            </View>
            <Text style={styles.sosText}>
              {sosActive ? 'SOS ACTIVE' : 'EMERGENCY SOS'}
            </Text>
            <Text style={styles.sosSubtext}>
              {sosActive ? 'Tap to cancel' : 'Tap to alert contacts'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.sosHint}>
          {shakeEnabled ? '✓ Shake detection enabled' : 'Enable shake detection below'}
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Navigate')}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIcon, { backgroundColor: Colors.primary + '20' }]}>
            <Ionicons name="map" size={28} color={Colors.primary} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Find Safe Route</Text>
            <Text style={styles.actionSubtitle}>AI-powered navigation with safety scores</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Advisor')}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIcon, { backgroundColor: Colors.info + '20' }]}>
            <Ionicons name="chatbubbles" size={28} color={Colors.info} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>HerGuardian AI</Text>
            <Text style={styles.actionSubtitle}>Get instant safety advice</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Heatmap')}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIcon, { backgroundColor: Colors.warning + '20' }]}>
            <Ionicons name="flame" size={28} color={Colors.warning} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Safety Heatmap</Text>
            <Text style={styles.actionSubtitle}>View community safety reports</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Safety Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Features</Text>

        <Card elevated>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShakeEnabled(!shakeEnabled)}
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="phone-portrait"
                size={24}
                color={shakeEnabled ? Colors.primary : Colors.textSecondary}
              />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingText}>Shake to SOS</Text>
                <Text style={styles.settingSubtext}>
                  {shakeEnabled ? 'Shake your phone to trigger emergency alert' : 'Enable shake detection for quick SOS'}
                </Text>
              </View>
            </View>
            <View style={[styles.toggle, shakeEnabled && styles.toggleActive]}>
              <View style={[styles.toggleThumb, shakeEnabled && styles.toggleThumbActive]} />
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation.navigate('EmergencyContacts')}
          >
            <View style={styles.settingLeft}>
              <Ionicons name="people" size={24} color={Colors.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingText}>Emergency Contacts</Text>
                <Text style={styles.settingSubtext}>
                  {emergencyContacts.length} contact{emergencyContacts.length !== 1 ? 's' : ''} added
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </Card>
      </View>

      {/* Safety Tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Tip</Text>
        <Card elevated style={styles.tipCard}>
          <View style={styles.tipHeader}>
            <Ionicons name="bulb" size={24} color={Colors.warning} />
            <Text style={styles.tipTitle}>Stay Alert</Text>
          </View>
          <Text style={styles.tipText}>
            Keep your phone charged and share your location with trusted contacts when walking alone at night.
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
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    marginTop: 10,
  },
  greeting: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#fff',
    opacity: 0.9,
    marginTop: 6,
  },
  sosContainer: {
    padding: 30,
    alignItems: 'center',
  },
  sosButton: {
    width: 220,
    height: 220,
    borderRadius: 110,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  sosButtonActive: {
    elevation: 8,
  },
  sosButtonPulse: {
    transform: [{ scale: 1.05 }],
  },
  sosGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sosIconContainer: {
    marginBottom: 8,
  },
  sosText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 8,
  },
  sosSubtext: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 4,
  },
  sosHint: {
    marginTop: 16,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionContent: {
    flex: 1,
    marginLeft: 16,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  settingTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  settingSubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.border,
    padding: 3,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  tipCard: {
    backgroundColor: Colors.warning + '10',
    borderColor: Colors.warning + '30',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 10,
  },
  tipText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
