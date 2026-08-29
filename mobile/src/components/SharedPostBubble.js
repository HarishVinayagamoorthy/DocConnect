import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import Avatar from './Avatar';
import Icon from './Icon';

export default function SharedPostBubble({
  post,
  isOutgoing = false,
  onViewPost,
}) {
  if (!post) return null;

  const author = post.authorId || {};
  const image = post.images && post.images.length > 0 ? post.images[0] : (post.imageUrl || null);

  return (
    <View style={[styles.container, isOutgoing ? styles.outgoingCard : styles.incomingCard]}>
      {/* Shared Post Mini Author Header */}
      <View style={styles.authorRow}>
        <Avatar
          uri={author.profileImageUrl}
          name={author.fullName || 'Doctor'}
          size={32}
        />
        <View style={styles.authorMeta}>
          <Text style={[typography.h3, styles.authorName]} numberOfLines={1}>
            {author.fullName || 'Doctor'}
          </Text>
          <Text style={[typography.caption, styles.authorSpecialty]} numberOfLines={1}>
            {author.occupation || 'Medical Professional'}
          </Text>
        </View>
      </View>

      {/* Post Image Preview */}
      {image && (
        <Image
          source={{ uri: image }}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}

      {/* Post Snippet */}
      {post.content ? (
        <Text style={[typography.b2, styles.postContent]} numberOfLines={3}>
          {post.content}
        </Text>
      ) : null}

      {/* View Post Action Button */}
      <TouchableOpacity
        style={styles.viewButton}
        onPress={() => onViewPost && onViewPost(post)}
        activeOpacity={0.7}
      >
        <Text style={styles.viewButtonText}>View Post</Text>
        <Icon name="external-link" size={16} color={colors.primaryDark} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 12,
    maxWidth: '85%',
    marginVertical: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  incomingCard: {
    backgroundColor: colors.surfaceCream,
    alignSelf: 'flex-start',
  },
  outgoingCard: {
    backgroundColor: colors.primaryLight,
    alignSelf: 'flex-end',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  authorMeta: {
    marginLeft: 8,
    flex: 1,
  },
  authorName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  authorSpecialty: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  postImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    backgroundColor: colors.surfaceWarm,
    marginBottom: 8,
  },
  postContent: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: 10,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  viewButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
