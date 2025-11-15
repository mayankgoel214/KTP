import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import { useUser } from '../context/UserContext';

export default function ProfileSetupScreen({ navigation }) {
  const { riskProfile, updateRiskProfile, emergencyContacts } = useUser();

  const profiles = [
    {
      value: 'CAUTIOUS',
      label: 'Cautious',
      icon: 'shield-checkmark',
      description: 'Prefer well-lit, crowded routes',
    },
    {
      value: 'MODERATE',
      label: 'Moderate',
      icon: 'shield-half',
      description: 'Balance safety and convenience',
    },
    {
      value: 'CONFIDENT',
      label: 'Confident',
      icon: 'shield',
      description: 'Prioritize shortest routes',
    },
  ];

  const handleProfileChange = (profile) => {
    updateRiskProfile(profile);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Preference</Text>
        <Text style={styles.sectionSubtitle}>
          Choose how you prefer to navigate
        </Text>

        {profiles.map((profile) => (
          <TouchableOpacity
            key={profile.value}
            style={[
              styles.profileCard,
              riskProfile === profile.value && styles.profileCardSelected,
            ]}
            onPress={() => handleProfileChange(profile.value)}
          >
            <Ionicons
              name={profile.icon}
              size={32}
              color={riskProfile === profile.value ? Colors.primary : Colors.textSecondary}
            />
            <View style={styles.profileText}>
              <Text
                style={[
                  styles.profileLabel,
                  riskProfile === profile.value && styles.profileLabelSelected,
                ]}
              >
                {profile.label}
              </Text>
              <Text style={styles.profileDescription}>{profile.description}</Text>
            </View>
            {riskProfile === profile.value && (
              <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        <TouchableOpacity
          style={styles.contactsCard}
          onPress={() => navigation.navigate('EmergencyContacts')}
        >
          <Ionicons name="people" size={28} color={Colors.primary} />
          <View style={styles.contactsText}>
            <Text style={styles.contactsLabel}>Manage Contacts</Text>
            <Text style={styles.contactsCount}>
              {emergencyContacts.length} contacts added
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            SafeHer AI uses AI-powered safety scoring to help you navigate safely.
            Your privacy and safety are our top priorities.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 5,
    marginBottom: 15,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  profileCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '20',
  },
  profileText: {
    flex: 1,
    marginLeft: 15,
  },
  profileLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  profileLabelSelected: {
    color: Colors.primary,
  },
  profileDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  contactsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
  },
  contactsText: {
    flex: 1,
    marginLeft: 15,
  },
  contactsLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  contactsCount: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
