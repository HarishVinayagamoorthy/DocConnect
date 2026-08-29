import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

export default function Button({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost'
  size = 'large',      // 'large' | 'medium' | 'small'
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
}) {
  const getContainerStyle = () => {
    const base = [styles.base];

    if (size === 'large') base.push(styles.sizeLarge);
    else if (size === 'medium') base.push(styles.sizeMedium);
    else if (size === 'small') base.push(styles.sizeSmall);

    if (variant === 'primary') {
      base.push(disabled ? styles.primaryDisabled : styles.primary);
    } else if (variant === 'secondary') {
      base.push(styles.secondary);
    } else if (variant === 'outline') {
      base.push(styles.outline);
    } else if (variant === 'ghost') {
      base.push(styles.ghost);
    }

    if (style) base.push(style);
    return base;
  };

  const getTextStyle = () => {
    const base = [typography.cta];

    if (size === 'small') {
      base.push({ fontSize: 13, lineHeight: 18 });
    } else if (size === 'medium') {
      base.push({ fontSize: 14, lineHeight: 20 });
    }

    if (variant === 'primary') {
      base.push({ color: colors.white });
    } else if (variant === 'secondary') {
      base.push({ color: colors.primaryDark });
    } else if (variant === 'outline') {
      base.push({ color: colors.primary });
    } else if (variant === 'ghost') {
      base.push({ color: colors.textPrimary });
    }

    if (disabled && variant !== 'primary') {
      base.push({ color: colors.textSecondary });
    }

    if (textStyle) base.push(textStyle);
    return base;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={getContainerStyle()}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.white : colors.primary}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={getTextStyle()}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  sizeLarge: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    minHeight: 52,
  },
  sizeMedium: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 40,
    borderRadius: 10,
  },
  sizeSmall: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    minHeight: 32,
    borderRadius: 8,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryDisabled: {
    backgroundColor: '#B2E5E5',
  },
  secondary: {
    backgroundColor: colors.primaryLight,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 8,
  },
});
