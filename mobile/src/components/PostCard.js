import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import Avatar from './Avatar';
import Icon from './Icon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PostCard({
  post,
  onLikePress,
  onSharePress,
  onAuthorPress,
}) {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);

  useEffect(() => {
    setLikesCount(post.likesCount || 0);
  }, [post.likesCount]);

  const author = post.authorId || {};
  const images = post.images || (post.imageUrl ? [post.imageUrl] : []);

  const handleLike = () => {
    if (liked) {
      setLiked(false);
      setLikesCount((prev) => Math.max(0, prev - 1));
    } else {
      setLiked(true);
      setLikesCount((prev) => prev + 1);
    }
    if (onLikePress) {
      onLikePress(post._id);
    }
  };

  const formatTimestamp = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <View style={styles.card}>
      {/* Author Header */}
      <TouchableOpacity
        style={styles.authorRow}
        activeOpacity={0.8}
        onPress={() => onAuthorPress && onAuthorPress(author)}
      >
        <Avatar
          uri={author.profileImageUrl}
          name={author.fullName || 'Doctor'}
          size={44}
        />
        <View style={styles.authorMeta}>
          <Text style={[typography.h3, styles.authorName]} numberOfLines={1}>
            {author.fullName || 'Dr. Medical Professional'}
          </Text>
          <Text style={[typography.b2, styles.authorSpecialty]} numberOfLines={1}>
            {author.occupation || 'Healthcare Specialist'}
          </Text>
        </View>
        <Text style={[typography.caption, styles.timestamp]}>
          {formatTimestamp(post.createdAt)}
        </Text>
      </TouchableOpacity>

      {/* Post Content Text */}
      {post.content ? (
        <Text style={[typography.b1, styles.content]}>
          {post.content}
        </Text>
      ) : null}

      {/* Images Section */}
      {images.length > 0 && (
        <View style={styles.imagesWrapper}>
          {images.length === 1 ? (
            <Image
              source={{ uri: images[0] }}
              style={styles.singleImage}
              resizeMode="cover"
            />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.multiImageScroll}
            >
              {images.map((imgUri, idx) => (
                <View key={idx} style={styles.multiImageItemWrapper}>
                  <Image
                    source={{ uri: imgUri }}
                    style={styles.multiImage}
                    resizeMode="cover"
                  />
                  <View style={styles.imageIndexBadge}>
                    <Text style={styles.imageIndexText}>{`${idx + 1}/${images.length}`}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleLike}
          activeOpacity={0.7}
        >
          <Icon
            name="heart"
            size={20}
            color={liked ? colors.badgeRed : colors.textSecondary}
            focused={liked}
          />
          <Text style={[styles.actionText, liked && { color: colors.badgeRed, fontWeight: '700' }]}>
            {likesCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onSharePress && onSharePress(post)}
          activeOpacity={0.7}
        >
          <Icon name="share" size={20} color={colors.textSecondary} />
          <Text style={styles.actionText}>
            {post.sharesCount || 0}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareChatCta}
          onPress={() => onSharePress && onSharePress(post)}
          activeOpacity={0.7}
        >
          <Icon name="chats" size={16} color={colors.primary} />
          <Text style={styles.shareChatCtaText}>Share to Chat</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorMeta: {
    flex: 1,
    marginLeft: 12,
  },
  authorName: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  authorSpecialty: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  timestamp: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  content: {
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: 12,
  },
  imagesWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  singleImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: colors.surfaceWarm,
  },
  multiImageScroll: {
    gap: 8,
  },
  multiImageItemWrapper: {
    position: 'relative',
  },
  multiImage: {
    width: SCREEN_WIDTH * 0.72,
    height: 200,
    borderRadius: 12,
    backgroundColor: colors.surfaceWarm,
  },
  imageIndexBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  imageIndexText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '600',
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginLeft: 6,
  },
  shareChatCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  shareChatCtaText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
    marginLeft: 6,
  },
});
