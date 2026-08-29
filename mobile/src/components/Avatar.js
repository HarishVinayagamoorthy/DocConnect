import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function Avatar({
  uri,
  name = 'User',
  size = 50,
  style,
  border = false,
  borderColor = colors.white,
  borderWidth = 2,
}) {
  const getInitials = (text) => {
    if (!text) return 'U';
    const parts = text.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const borderRadius = size / 2;

  const containerStyle = [
    styles.container,
    {
      width: size,
      height: size,
      borderRadius,
      backgroundColor: colors.surfaceWarm,
    },
    border && {
      borderWidth,
      borderColor,
    },
    style,
  ];

  if (uri && uri.trim().length > 0) {
    return (
      <View style={containerStyle}>
        <Image
          source={{ uri }}
          style={[styles.image, { width: size, height: size, borderRadius }]}
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <View style={[containerStyle, styles.placeholder]}>
      <Text
        style={[
          styles.initials,
          {
            fontSize: size * 0.38,
            color: colors.primaryDark,
          },
        ]}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: '#E0F2F1',
  },
  initials: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
