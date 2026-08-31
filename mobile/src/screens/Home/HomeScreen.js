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
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import PostCard from '../../components/PostCard';
import Icon from '../../components/Icon';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { postApi, userApi } from '../../api';

export default function HomeScreen({ navigation }) {
  const { currentUser, updateCurrentUser, logout } = useAuth();
  const { setSelectedPostToShare, feedRefreshTrigger } = useApp();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchFeed = useCallback(async (pageNum = 1, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      setErrorMessage(null);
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

      // Refresh current user details
      try {
        const userRes = await userApi.getMe();
        if (userRes.success && userRes.data) {
          updateCurrentUser(userRes.data);
        }
      } catch (e) {
        // silent background user refresh
      }
    } catch (error) {
      console.error('Error fetching home feed:', error);
      setErrorMessage(
        error.message?.includes('Network Error') || error.code === 'ECONNABORTED'
          ? 'Unable to connect to backend server. Make sure your phone and laptop are on the same Wi-Fi.'
          : (error.response?.data?.message || 'Failed to load posts.')
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updateCurrentUser]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchFeed(1);
    });
    fetchFeed(1);
    return unsubscribe;
  }, [navigation, fetchFeed, feedRefreshTrigger]);

  const handleRefresh = () => {
    fetchFeed(1, true);
  };

  const handleLoadMore = () => {
    if (!loading && !refreshing && hasMore) {
      fetchFeed(page + 1);
    }
  };

  const handleLikePost = async (postId) => {
    try {
      await postApi.likePost(postId);
    } catch (error) {
      console.warn('Error persisting post like to backend:', error);
    }
  };

  const handleSharePost = (post) => {
    setSelectedPostToShare(post);
    navigation.navigate('ShareToChat', { post });
  };

  const handleAuthorPress = async (author) => {
    if (!author?._id) return;
    if (author._id.toString() === currentUser?._id?.toString()) {
      return;
    }

    try {
      const userDetails = await userApi.getUserById(author._id);
      if (userDetails.success && userDetails.data?.connectionStatus === 'accepted') {
        navigation.navigate('ChatDetail', {
          user: author,
          conversationName: author.fullName,
        });
      } else {
        Alert.alert(
          'Connect to Message',
          `You must be connected with ${author.fullName || 'this doctor'} to start a chat.`,
          [
            {
              text: 'Explore Network',
              onPress: () => navigation.navigate('MainTabs', { screen: 'Discover' }),
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      }
    } catch (e) {
      navigation.navigate('MainTabs', { screen: 'Discover' });
    }
  };

  const handleCreatePostPress = () => {
    navigation.navigate('CreatePost');
  };

  const handleLogoutPress = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of DocConnect?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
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
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Create Post"
        >
          <View pointerEvents="none" style={styles.quickPostInner}>
            <Icon name="image" size={20} color={colors.primary} />
            <Text style={styles.quickPostPlaceholder}>
              Share clinical case, research or article...
            </Text>
            <View style={styles.quickPostPlus}>
              <Icon name="plus" size={16} color={colors.white} />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {errorMessage && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Button
            title="Tap to Retry"
            size="small"
            variant="outline"
            onPress={() => fetchFeed(1)}
            style={styles.retryBtn}
          />
        </View>
      )}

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
          <View style={styles.headerRightActions}>
            <TouchableOpacity
              style={styles.createPostHeaderBtn}
              onPress={handleCreatePostPress}
              activeOpacity={0.7}
              accessibilityLabel="Create Post"
            >
              <Icon name="plus" size={20} color={colors.primaryDark} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.logoutHeaderBtn}
              onPress={handleLogoutPress}
              activeOpacity={0.7}
              accessibilityLabel="Log Out"
            >
              <Icon name="logout" size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>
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
              onLikePress={handleLikePost}
              onSharePress={handleSharePost}
              onAuthorPress={handleAuthorPress}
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
          ListEmptyComponent={
            !errorMessage ? (
              <View style={styles.emptyContainer}>
                <Text style={[typography.b1, styles.emptyText]}>No posts available yet.</Text>
              </View>
            ) : null
          }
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
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  createPostHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEE2E2',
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
    backgroundColor: colors.backgroundLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickPostInner: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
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
  errorCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 13,
    color: '#991B1B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 8,
  },
  retryBtn: {
    marginTop: 4,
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
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
