import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import Icon from './Icon';

export default function Header({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  rightComponent,
  isHomeHeader = false,
  onNotificationPress,
  style,
}) {
  return (
    <View style={[styles.headerContainer, style]}>
      <View style={styles.leftSection}>
        {showBack && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackPress}
            activeOpacity={0.7}
            accessibilityLabel="Go back"
          >
            <Icon name="back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        )}

        {isHomeHeader ? (
          <View style={styles.brandRow}>
            <Text style={styles.brandDoc}>Doc</Text>
            <Text style={styles.brandConnect}>Connect</Text>
          </View>
        ) : (
          <View style={styles.titleWrapper}>
            {title && <Text style={[typography.h2, styles.headerTitle]} numberOfLines={1}>{title}</Text>}
            {subtitle && <Text style={[typography.b2, styles.headerSubtitle]} numberOfLines={1}>{subtitle}</Text>}
          </View>
        )}
      </View>

      <View style={styles.rightSection}>
        {rightComponent}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 14,
    padding: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandDoc: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryDark,
    letterSpacing: -0.5,
  },
  brandConnect: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  titleWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
