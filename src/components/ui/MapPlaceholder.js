import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';

/**
 * Stands in for a MapView when no Google Maps API key is configured.
 *
 * This is not cosmetic. react-native-maps with PROVIDER_GOOGLE and no key
 * throws `RuntimeException: API key not found` from MapsInitializer while the
 * native view is being constructed, which kills the whole process — so the
 * map must not be mounted at all rather than rendered and left blank.
 */
export default function MapPlaceholder({ note }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="map-outline" size={44} color={Colors.textSecondary} />
      <Text style={styles.title}>Map not available in this build</Text>
      <Text style={styles.body}>
        {note || 'Google Maps needs an API key, which this build ships without.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 32,
    gap: 10,
  },
  title: { fontSize: 17, fontWeight: '700', color: Colors.text, marginTop: 6 },
  body: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
});
