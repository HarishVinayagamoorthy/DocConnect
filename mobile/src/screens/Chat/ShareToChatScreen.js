import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import Button from '../../components/Button';
import { connectionApi, chatApi } from '../../api';

export default function ShareToChatScreen({ navigation, route }) {
  const post = route.params?.post;
  const [contacts, setContacts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await connectionApi.getAcceptedConnections();
      if (res.success && res.data) {
        setContacts(res.data);
      }
    } catch (error) {
      console.error('Error fetching contacts for share:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const toggleSelect = (userId) => {
    if (selectedIds.includes(userId)) {
      setSelectedIds((prev) => prev.filter((id) => id !== userId));
    } else {
      setSelectedIds((prev) => [...prev, userId]);
    }
  };

  const handleSendShare = async () => {
    if (selectedIds.length === 0 || !post?._id) return;

    try {
      setSending(true);
      const res = await chatApi.sendMessage({
        recipientIds: selectedIds,
        sharedPostId: post._id,
        message: 'Shared a clinical update with you.',
      });

      if (res.success) {
        Alert.alert(
          'Post Shared',
          `Successfully shared with ${selectedIds.length} ${selectedIds.length === 1 ? 'colleague' : 'colleagues'}.`,
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error sharing post:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to share post');
    } finally {
      setSending(false);
    }
  };

  const renderContactItem = ({ item }) => {
    const user = item.user;
    const isSelected = selectedIds.includes(user._id);

    return (
      <TouchableOpacity
        style={[styles.contactRow, isSelected && styles.contactRowSelected]}
        onPress={() => toggleSelect(user._id)}
        activeOpacity={0.7}
      >
        <Avatar
          uri={user.profileImageUrl}
          name={user.fullName || 'Doctor'}
          size={48}
        />

        <View style={styles.contactMeta}>
          <Text style={[typography.h3, styles.contactName]} numberOfLines={1}>
            {user.fullName || 'Doctor'}
          </Text>
          <Text style={[typography.b2, styles.contactSpecialty]} numberOfLines={1}>
            {user.occupation || 'Medical Specialist'}
          </Text>
        </View>

        {/* Checkbox */}
        <View
          style={[
            styles.checkbox,
            isSelected && styles.checkboxSelected,
          ]}
        >
          {isSelected && <Icon name="check" size={14} color={colors.white} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Bottom Sheet Header */}
      <View style={styles.sheetHeader}>
        <View style={styles.headerTitleRow}>
          <Text style={[typography.h2, styles.sheetTitle]}>Share to Chat</Text>
          {selectedIds.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{selectedIds.length}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="close" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Post Snippet Preview */}
      {post && (
        <View style={styles.postSnippet}>
          <Text style={styles.snippetLabel}>Attached Post:</Text>
          <Text style={styles.snippetContent} numberOfLines={1}>
            {post.content || 'Medical Post with Image'}
          </Text>
        </View>
      )}

      {loading && contacts.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.b2, styles.loadingText]}>Loading connections...</Text>
        </View>
      ) : (
        <FlatList
          data={contacts}
          keyExtractor={(item) => item.connectionId || item.user._id}
          renderItem={renderContactItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[typography.b1, styles.emptyTitle]}>No Connected Doctors</Text>
              <Text style={[typography.b2, styles.emptySubtitle]}>
                You must connect with doctors first before sharing posts directly to chat.
              </Text>
            </View>
          }
        />
      )}

      {/* Sticky Send Footer */}
      <View style={styles.footer}>
        <Button
          title={
            selectedIds.length > 0
              ? `Send to ${selectedIds.length} ${selectedIds.length === 1 ? 'Person' : 'People'}`
              : 'Select Recipients'
          }
          onPress={handleSendShare}
          loading={sending}
          disabled={selectedIds.length === 0}
          size="large"
          style={styles.sendButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  countBadge: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countBadgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  postSnippet: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  snippetLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
    textTransform: 'uppercase',
  },
  snippetContent: {
    fontSize: 13,
    color: colors.textPrimary,
    marginTop: 2,
  },
  listContent: {
    paddingVertical: 10,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  contactRowSelected: {
    backgroundColor: colors.primaryLight,
  },
  contactMeta: {
    flex: 1,
    marginLeft: 14,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  contactSpecialty: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  checkboxSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  sendButton: {
    width: '100%',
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
    fontSize: 18,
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
