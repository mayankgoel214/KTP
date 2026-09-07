import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';

/**
 * Shown when a feature needs an API key the build does not have. The point is
 * that a missing key looks like a missing key, not like a broken app: a map
 * with no tiles is otherwise indistinguishable from one that failed to load.
 */
export default function MissingKeyBanner({ feature, detail }) {
  return (
    <View style={styles.banner}>
      <Ionicons name="key-outline" size={18} color={Colors.warning} />
      <View style={styles.textWrap}>
        <Text style={styles.title}>{feature} is not configured in this build</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.warning + '18',
    borderColor: Colors.warning,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  textWrap: { flex: 1 },
  title: { fontSize: 13, fontWeight: '600', color: Colors.text },
  detail: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
