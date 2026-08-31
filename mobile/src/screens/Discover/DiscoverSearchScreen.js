import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Icon from '../../components/Icon';
import ProfileCard from '../../components/ProfileCard';
import { userApi, connectionApi } from '../../api';

export default function DiscoverSearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    // Focus input on mount
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchUsers(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const searchUsers = async (searchStr) => {
    try {
      setLoading(true);
      const res = await userApi.getUsers(searchStr);
      if (res.success && res.data) {
        setResults(res.data);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (targetUser) => {
    try {
      const res = await connectionApi.sendRequest(targetUser._id);
      if (res.success) {
        setResults((prev) =>
          prev.map((u) =>
            u._id === targetUser._id ? { ...u, connectionStatus: 'pending' } : u
          )
        );
        Alert.alert('Request Sent', `Connection request sent to ${targetUser.fullName}`);
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send request');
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header Bar */}
      <View style={styles.searchHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.searchInputContainer}>
          <Icon name="search" size={18} color={colors.textSecondary} />
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder="Search by name or specialty..."
            placeholderTextColor={colors.textSecondary}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7}>
              <Icon name="close" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Results Header: "N profile matches" */}
      <View style={styles.resultHeader}>
        <Text style={[typography.h3, styles.resultCountText]}>
          {results.length} profile {results.length === 1 ? 'match' : 'matches'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[typography.b2, styles.loadingText]}>Searching directory...</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ProfileCard
              user={item}
              variant="list"
              onConnectPress={handleConnect}
              onMessagePress={handleMessage}
              onProfilePress={(u) => (u.connectionStatus === 'accepted' ? handleMessage(u) : null)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[typography.b1, styles.emptyText]}>
                No practitioners found matching "{query}"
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
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: colors.textPrimary,
  },
  resultHeader: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  resultCountText: {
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
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
