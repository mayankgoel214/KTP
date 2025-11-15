import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';

export default function SafetyBadge({ score, category, size = 'medium', showIcon = true }) {
  const getColorForScore = () => {
    if (category === 'SAFE' || score >= 70) return Colors.safest;
    if (category === 'MODERATE' || score >= 40) return Colors.moderate;
    return Colors.danger;
  };

  const getTextForCategory = () => {
    if (category === 'SAFE' || score >= 70) return 'Safe';
    if (category === 'MODERATE' || score >= 40) return 'Moderate';
    return 'Caution';
  };

  const getIconForCategory = () => {
    if (category === 'SAFE' || score >= 70) return 'shield-checkmark';
    if (category === 'MODERATE' || score >= 40) return 'alert-circle';
    return 'warning';
  };

  const color = getColorForScore();
  const text = getTextForCategory();
  const icon = getIconForCategory();

  return (
    <View style={[styles.badge, styles[size], { backgroundColor: color + '20', borderColor: color }]}>
      {showIcon && (
        <Ionicons
          name={icon}
          size={size === 'small' ? 14 : size === 'large' ? 22 : 18}
          color={color}
          style={styles.icon}
        />
      )}
      <Text style={[styles.text, styles[`${size}Text`], { color }]}>
        {score !== undefined ? `${Math.round(score)}% ${text}` : text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  small: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  medium: {},
  large: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 11,
  },
  mediumText: {},
  largeText: {
    fontSize: 15,
  },
});
