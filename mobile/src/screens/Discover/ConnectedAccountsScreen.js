import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Header from '../../components/Header';
import ProfileCard from '../../components/ProfileCard';
import { connectionApi } from '../../api';

export default function ConnectedAccountsScreen({ navigation }) {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConnections = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const res = await connectionApi.getAcceptedConnections();
      if (res.success && res.data) {
        setConnections(res.data);
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const handleMessage = (targetUser) => {
    navigation.navigate('ChatDetail', {
      user: targetUser,
      conversationName: targetUser.fullName,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Connected Accounts"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      {/* Header: "N connects" */}
      <View style={styles.headerCountSection}>
        <Text style={[typography.h3, styles.countText]}>
          {connections.length} {connections.length === 1 ? 'Connect' : 'Connects'}
        </Text>
      </View>

      {loading && connections.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.b2, styles.loadingText]}>Loading your network...</Text>
        </View>
      ) : (
        <FlatList
          data={connections}
          keyExtractor={(item) => item.connectionId}
          renderItem={({ item }) => (
            <ProfileCard
              user={{ ...item.user, connectionStatus: 'accepted' }}
              variant="list"
              onMessagePress={handleMessage}
              onProfilePress={handleMessage}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchConnections(true)}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[typography.b1, styles.emptyTitle]}>No connections yet</Text>
              <Text style={[typography.b2, styles.emptySubtitle]}>
                Explore the Discover tab to connect with fellow doctors and medical specialists.
              </Text>
            </View>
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
  headerCountSection: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  countText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  listContent: {
    paddingBottom: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: colors.textSecondary,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
