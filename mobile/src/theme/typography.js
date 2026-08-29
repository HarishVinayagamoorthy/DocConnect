import { StyleSheet, Platform } from 'react-native';
import { colors } from './colors';

export const fontFamilies = {
  regular: Platform.select({
    ios: 'DMSans-Regular',
    android: 'DMSans_400Regular',
    default: 'sans-serif',
  }),
  medium: Platform.select({
    ios: 'DMSans-Medium',
    android: 'DMSans_500Medium',
    default: 'sans-serif-medium',
  }),
  bold: Platform.select({
    ios: 'DMSans-Bold',
    android: 'DMSans_700Bold',
    default: 'sans-serif',
  }),
};

export const typography = StyleSheet.create({
  // H1-Header: Bold 24px
  h1: {
    fontFamily: fontFamilies.bold,
    fontWeight: '700',
    fontSize: 24,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  // H2-Sub-Header: Bold 20px
  h2: {
    fontFamily: fontFamilies.bold,
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 28,
    color: colors.textPrimary,
  },
  // H3-Title: Bold 16px
  h3: {
    fontFamily: fontFamilies.bold,
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  // B1-Body: Medium 16px
  b1: {
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  // B2-Body: Regular 14px
  b2: {
    fontFamily: fontFamilies.regular,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  // CTA-ButtonText: Bold 16px
  cta: {
    fontFamily: fontFamilies.bold,
    fontWeight: '700',
    fontSize: 16,
    lineHeight: 20,
    color: colors.white,
  },
  // Caption: Regular 12px
  caption: {
    fontFamily: fontFamilies.regular,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
});
