import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Header from '../../components/Header';
import ProfileCard from '../../components/ProfileCard';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import Button from '../../components/Button';
import { connectionApi, userApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function ConnectedAccountsScreen({ navigation }) {
  const { updateCurrentUser } = useAuth();
  const [connections, setConnections] = useState([]);
  const [pendingIncoming, setPendingIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actingId, setActingId] = useState(null);

  const fetchAllData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      
      const [connRes, pendingRes] = await Promise.all([
        connectionApi.getAcceptedConnections(),
        connectionApi.getPendingConnections(),
      ]);

      if (connRes.success && connRes.data) {
        setConnections(connRes.data);
      }
      if (pendingRes.success && pendingRes.data?.incoming) {
        setPendingIncoming(pendingRes.data.incoming);
      }

      // Refresh current user connectionsCount in background
      try {
        const userRes = await userApi.getMe();
        if (userRes.success && userRes.data) {
          updateCurrentUser(userRes.data);
        }
      } catch (e) {}
    } catch (error) {
      console.error('Error fetching connections data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updateCurrentUser]);

  // Screen focus listener ensures fresh pending invitations and connected accounts
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAllData();
    });
    fetchAllData();
    return unsubscribe;
  }, [navigation, fetchAllData]);

  const handleAccept = async (connectionId, requester) => {
    try {
      setActingId(connectionId);
      const res = await connectionApi.acceptConnection(connectionId);
      if (res.success) {
        // Optimistically remove from pending and add to connections list
        setPendingIncoming((prev) => prev.filter((item) => item._id !== connectionId));
        setConnections((prev) => [
          {
            connectionId: res.data._id || connectionId,
            connectedAt: new Date().toISOString(),
            user: requester,
          },
          ...prev,
        ]);

        Alert.alert(
          'Connection Accepted',
          `You are now connected with ${requester.fullName}. You can now share cases and message directly.`,
          [
            {
              text: 'Send Message',
              onPress: () => {
                navigation.navigate('ChatDetail', {
                  user: requester,
                  conversationName: requester.fullName,
                });
              },
            },
            { text: 'OK', style: 'cancel' },
          ]
        );
      }
    } catch (error) {
      console.error('Error accepting connection:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to accept connection request');
    } finally {
      setActingId(null);
    }
  };

  const handleDecline = async (connectionId) => {
    try {
      setActingId(connectionId);
      const res = await connectionApi.declineConnection(connectionId);
      if (res.success) {
        setPendingIncoming((prev) => prev.filter((item) => item._id !== connectionId));
      }
    } catch (error) {
      console.error('Error declining connection:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to decline request');
    } finally {
      setActingId(null);
    }
  };

  const handleMessage = (targetUser) => {
    navigation.navigate('ChatDetail', {
      user: targetUser,
      conversationName: targetUser.fullName,
    });
  };

  const renderHeader = () => (
    <View>
      {/* 1. Pending Incoming Requests Section */}
      {pendingIncoming.length > 0 && (
        <View style={styles.pendingSection}>
          <View style={styles.pendingHeaderRow}>
            <Text style={[typography.h3, styles.pendingSectionTitle]}>
              Pending Invitations ({pendingIncoming.length})
            </Text>
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>Action Required</Text>
            </View>
          </View>

          {pendingIncoming.map((item) => {
            const requester = item.requesterId || {};
            const isProcessing = actingId === item._id;

            return (
              <View key={item._id} style={styles.pendingCard}>
                <Avatar
                  uri={requester.profileImageUrl}
                  name={requester.fullName || 'Doctor'}
                  size={52}
                />
                <View style={styles.pendingMeta}>
                  <Text style={[typography.h3, styles.pendingName]} numberOfLines={1}>
                    {requester.fullName || 'Dr. Medical Colleague'}
                  </Text>
                  <Text style={[typography.b2, styles.pendingSpecialty]} numberOfLines={1}>
                    {requester.occupation || 'Medical Practitioner'}
                  </Text>
                  <Text style={[typography.caption, styles.pendingSubtext]}>
                    Wants to connect with you
                  </Text>

                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[styles.acceptBtn, isProcessing && styles.btnDisabled]}
                      onPress={() => handleAccept(item._id, requester)}
                      disabled={isProcessing}
                      activeOpacity={0.8}
                    >
                      {isProcessing ? (
                        <ActivityIndicator size="small" color={colors.white} />
                      ) : (
                        <>
                          <Icon name="check" size={14} color={colors.white} />
                          <Text style={styles.acceptBtnText}>Accept</Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.declineBtn, isProcessing && styles.btnDisabled]}
                      onPress={() => handleDecline(item._id)}
                      disabled={isProcessing}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.declineBtnText}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* 2. Connected Network Count Header */}
      <View style={styles.headerCountSection}>
        <Text style={[typography.h3, styles.countText]}>
          {connections.length} {connections.length === 1 ? 'Connected Colleague' : 'Connected Colleagues'}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="My Network"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      {loading && connections.length === 0 && pendingIncoming.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.b2, styles.loadingText]}>Loading your network...</Text>
        </View>
      ) : (
        <FlatList
          data={connections}
          keyExtractor={(item) => item.connectionId || item._id}
          ListHeaderComponent={renderHeader}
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
              onRefresh={() => fetchAllData(true)}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[typography.b1, styles.emptyTitle]}>No connected doctors yet</Text>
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
  pendingSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  pendingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  pendingSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  pendingCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E0F2FE',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  pendingMeta: {
    flex: 1,
    marginLeft: 12,
  },
  pendingName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pendingSpecialty: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  pendingSubtext: {
    fontSize: 11,
    color: colors.primaryDark,
    marginTop: 2,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  acceptBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  declineBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  declineBtnText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  headerCountSection: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  countText: {
    fontSize: 15,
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
