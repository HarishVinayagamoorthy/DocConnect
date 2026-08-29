import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import PostCard from '../../components/PostCard';
import Icon from '../../components/Icon';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { postApi, userApi } from '../../api';

export default function HomeScreen({ navigation }) {
  const { currentUser, updateCurrentUser } = useAuth();
  const { setSelectedPostToShare, feedRefreshTrigger } = useApp();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchFeed = useCallback(async (pageNum = 1, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const res = await postApi.getPosts(10, pageNum);

      if (res.success && res.data) {
        if (pageNum === 1) {
          setPosts(res.data);
        } else {
          setPosts((prev) => [...prev, ...res.data]);
        }
        setHasMore(res.pagination?.hasMore ?? false);
        setPage(pageNum);
      }

      // Also refresh current user details
      try {
        const userRes = await userApi.getMe();
        if (userRes.success && userRes.data) {
          updateCurrentUser(userRes.data);
        }
      } catch (e) {
        // silent fail on background user refresh
      }
    } catch (error) {
      console.error('Error fetching home feed:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updateCurrentUser]);

  useEffect(() => {
    fetchFeed(1);
  }, [fetchFeed, feedRefreshTrigger]);

  const handleRefresh = () => {
    fetchFeed(1, true);
  };

  const handleLoadMore = () => {
    if (!loading && !refreshing && hasMore) {
      fetchFeed(page + 1);
    }
  };

  const handleSharePost = (post) => {
    setSelectedPostToShare(post);
    navigation.navigate('ShareToChat', { post });
  };

  const handleCreatePostPress = () => {
    navigation.navigate('CreatePost');
  };

  // Header component with 120px Current-User Hero Card
  const renderHeader = () => (
    <View style={styles.heroSection}>
      <View style={styles.currentUserCard}>
        {/* Connections Count Pill */}
        <View style={styles.connectionsPillWrapper}>
          <TouchableOpacity
            style={styles.connectionsPill}
            onPress={() => navigation.navigate('ConnectedAccounts')}
            activeOpacity={0.8}
          >
            <Icon name="connect" size={14} color={colors.primaryDark} />
            <Text style={styles.connectionsPillText}>
              {currentUser?.connectionsCount || 0} Connects
            </Text>
          </TouchableOpacity>
        </View>

        {/* 120px Avatar */}
        <View style={styles.avatarWrapper}>
          <Avatar
            uri={currentUser?.profileImageUrl}
            name={currentUser?.fullName || 'Doctor'}
            size={120}
            border
            borderColor={colors.primaryLight}
            borderWidth={4}
          />
        </View>

        {/* User Info */}
        <Text style={[typography.h1, styles.currentUserName]} numberOfLines={1}>
          {currentUser?.fullName || 'Dr. Medical Professional'}
        </Text>
        <Text style={[typography.b1, styles.currentUserSpecialty]} numberOfLines={1}>
          {currentUser?.occupation || 'Specialist Physician'}
        </Text>

        {/* Quick Post Prompt Bar */}
        <TouchableOpacity
          style={styles.quickPostBar}
          onPress={handleCreatePostPress}
          activeOpacity={0.8}
        >
          <Icon name="image" size={20} color={colors.primary} />
          <Text style={styles.quickPostPlaceholder}>
            Share clinical case, research or article...
          </Text>
          <View style={styles.quickPostPlus}>
            <Icon name="plus" size={16} color={colors.white} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.feedDivider}>
        <Text style={[typography.h3, styles.feedTitle]}>Recent Updates</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header
        isHomeHeader
        rightComponent={
          <TouchableOpacity
            style={styles.createPostHeaderBtn}
            onPress={handleCreatePostPress}
            activeOpacity={0.7}
            accessibilityLabel="Create Post"
          >
            <Icon name="plus" size={22} color={colors.primaryDark} />
          </TouchableOpacity>
        }
      />

      {loading && posts.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.b2, styles.loadingText]}>Loading clinical updates...</Text>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onSharePress={handleSharePost}
              onAuthorPress={(author) => {
                navigation.navigate('ChatDetail', {
                  user: author,
                  conversationName: author.fullName,
                });
              }}
            />
          )}
          ListHeaderComponent={renderHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  createPostHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  heroSection: {
    paddingTop: 12,
  },
  currentUserCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  connectionsPillWrapper: {
    width: '100%',
    alignItems: 'flex-end',
  },
  connectionsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  connectionsPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  avatarWrapper: {
    marginVertical: 12,
  },
  currentUserName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  currentUserSpecialty: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  quickPostBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPostPlaceholder: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    marginLeft: 10,
  },
  quickPostPlus: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedDivider: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  feedTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
  },
});
