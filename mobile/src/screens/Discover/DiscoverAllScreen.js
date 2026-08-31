import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Header from '../../components/Header';
import Icon from '../../components/Icon';
import ProfileCard from '../../components/ProfileCard';
import { userApi, connectionApi } from '../../api';

export default function DiscoverAllScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDiscoverUsers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const res = await userApi.getUsers();
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (error) {
      console.error('Error fetching discover users:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchDiscoverUsers();
    });
    fetchDiscoverUsers();
    return unsubscribe;
  }, [navigation, fetchDiscoverUsers]);

  const handleConnect = async (targetUser) => {
    try {
      const res = await connectionApi.sendRequest(targetUser._id);
      if (res.success) {
        // Optimistically update status to pending
        setUsers((prev) =>
          prev.map((u) =>
            u._id === targetUser._id ? { ...u, connectionStatus: 'pending' } : u
          )
        );
        Alert.alert('Request Sent', `Connection request sent to ${targetUser.fullName}.`);
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send connection request');
    }
  };

  const handleMessage = (targetUser) => {
    if (targetUser.connectionStatus !== 'accepted') {
      Alert.alert('Not Connected', `You must connect with ${targetUser.fullName} before messaging.`);
      return;
    }
    navigation.navigate('ChatDetail', {
      user: targetUser,
      conversationName: targetUser.fullName,
    });
  };

  const renderHeader = () => (
    <View style={styles.headerArea}>
      {/* Search Bar Trigger */}
      <TouchableOpacity
        style={styles.searchBar}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('DiscoverSearch')}
      >
        <Icon name="search" size={20} color={colors.textSecondary} />
        <Text style={styles.searchPlaceholder}>Search by name or specialty...</Text>
      </TouchableOpacity>

      {/* Connected Accounts Quick Link Pill */}
      <View style={styles.connectedRow}>
        <Text style={[typography.h2, styles.sectionTitle]}>People you may know</Text>
        <TouchableOpacity
          style={styles.connectedLink}
          onPress={() => navigation.navigate('ConnectedAccounts')}
          activeOpacity={0.7}
        >
          <Icon name="connect" size={14} color={colors.primaryDark} />
          <Text style={styles.connectedLinkText}>My Network</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Discover" />

      {loading && users.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.b2, styles.loadingText]}>Finding medical practitioners...</Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          numColumns={2}
          renderItem={({ item }) => (
            <ProfileCard
              user={item}
              variant="grid"
              onConnectPress={handleConnect}
              onMessagePress={handleMessage}
              onProfilePress={(u) => (u.connectionStatus === 'accepted' ? handleMessage(u) : null)}
            />
          )}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.columnWrapper}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchDiscoverUsers(true)}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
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
  listContainer: {
    paddingHorizontal: 10,
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  headerArea: {
    paddingHorizontal: 6,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  searchPlaceholder: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 10,
  },
  connectedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  connectedLink: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceWarm,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  connectedLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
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
