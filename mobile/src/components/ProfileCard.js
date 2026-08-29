import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import Avatar from './Avatar';
import Icon from './Icon';
import Button from './Button';

export default function ProfileCard({
  user,
  variant = 'grid', // 'grid' | 'list'
  onConnectPress,
  onMessagePress,
  onProfilePress,
}) {
  const isConnected = user.connectionStatus === 'accepted';
  const isPending = user.connectionStatus === 'pending' || user.connectionStatus === 'incoming_pending';

  if (variant === 'list') {
    return (
      <TouchableOpacity
        style={styles.listCard}
        activeOpacity={0.7}
        onPress={() => onProfilePress && onProfilePress(user)}
      >
        <Avatar
          uri={user.profileImageUrl}
          name={user.fullName}
          size={50}
        />

        <View style={styles.listMeta}>
          <Text style={[typography.h3, styles.listName]} numberOfLines={1}>
            {user.fullName}
          </Text>
          <Text style={[typography.b2, styles.listSpecialty]} numberOfLines={1}>
            {user.occupation || 'Medical Practitioner'}
          </Text>
          <View style={styles.locationRow}>
            <Icon name="location-pin" size={14} color={colors.textSecondary} />
            <Text style={[typography.caption, styles.locationText]} numberOfLines={1}>
              {user.location || `${user.connectionsCount || 0} connects`}
            </Text>
          </View>
        </View>

        <View style={styles.listAction}>
          {isConnected ? (
            <TouchableOpacity
              style={styles.messageIconButton}
              onPress={() => onMessagePress && onMessagePress(user)}
              activeOpacity={0.7}
              accessibilityLabel="Chat with user"
            >
              <Icon name="chats" size={20} color={colors.primaryDark} />
            </TouchableOpacity>
          ) : isPending ? (
            <View style={styles.pendingPill}>
              <Text style={styles.pendingPillText}>Pending</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addIconButton}
              onPress={() => onConnectPress && onConnectPress(user)}
              activeOpacity={0.7}
              accessibilityLabel="Connect with user"
            >
              <Icon name="add-user" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  // Grid Card (2-column layout for Discover All)
  return (
    <View style={styles.gridCard}>
      {/* Connections Count Pill */}
      <View style={styles.pillContainer}>
        <View style={styles.connectionsPill}>
          <Text style={styles.connectionsPillText}>
            {user.connectionsCount || 0} connects
          </Text>
        </View>
      </View>

      {/* Avatar 64px */}
      <View style={styles.avatarWrapper}>
        <Avatar
          uri={user.profileImageUrl}
          name={user.fullName}
          size={64}
        />
      </View>

      {/* Details */}
      <Text style={[typography.h3, styles.gridName]} numberOfLines={1}>
        {user.fullName}
      </Text>
      <Text style={[typography.b2, styles.gridSpecialty]} numberOfLines={2}>
        {user.occupation || 'Specialist'}
      </Text>

      {/* CTA Button */}
      <View style={styles.gridButtonWrapper}>
        {isConnected ? (
          <Button
            title="Message"
            variant="secondary"
            size="small"
            icon={<Icon name="chats" size={16} color={colors.primaryDark} />}
            onPress={() => onMessagePress && onMessagePress(user)}
            style={styles.gridButton}
          />
        ) : isPending ? (
          <Button
            title="Pending"
            variant="outline"
            size="small"
            disabled
            style={styles.gridButton}
          />
        ) : (
          <Button
            title="Connect"
            variant="primary"
            size="small"
            icon={<Icon name="plus" size={14} color={colors.white} />}
            onPress={() => onConnectPress && onConnectPress(user)}
            style={styles.gridButton}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Grid Styles
  gridCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    flex: 1,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  pillContainer: {
    width: '100%',
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  connectionsPill: {
    backgroundColor: colors.surfaceWarm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  connectionsPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  avatarWrapper: {
    marginVertical: 8,
  },
  gridName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: 4,
  },
  gridSpecialty: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 12,
    minHeight: 32,
  },
  gridButtonWrapper: {
    width: '100%',
  },
  gridButton: {
    width: '100%',
    borderRadius: 8,
  },

  // List Styles
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listMeta: {
    flex: 1,
    marginLeft: 14,
  },
  listName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  listSpecialty: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  locationText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  listAction: {
    marginLeft: 10,
  },
  addIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceWarm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pendingPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: colors.backgroundLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pendingPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
