import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  Image,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import SharedPostBubble from '../../components/SharedPostBubble';
import { useAuth } from '../../context/AuthContext';
import { chatApi } from '../../api';

export default function ChatDetailScreen({ navigation, route }) {
  const { user } = route.params || {};
  const { currentUser } = useAuth();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const flatListRef = useRef(null);

  const targetUserId = user?._id;

  const fetchThread = useCallback(async (isPolling = false) => {
    if (!targetUserId) return;
    try {
      if (!isPolling) setLoading(true);
      const res = await chatApi.getChatThread(targetUserId);
      if (res.success && res.data) {
        setMessages(res.data);
      }
      // Mark incoming messages as read
      await chatApi.markAsRead(targetUserId);
    } catch (error) {
      if (!isPolling) console.error('Error fetching chat thread:', error);
    } finally {
      if (!isPolling) setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    fetchThread();

    // User Amendment 3: Polling every 3.5 seconds while screen is mounted/focused
    const interval = setInterval(() => {
      fetchThread(true);
    }, 3500);

    return () => clearInterval(interval);
  }, [fetchThread]);

  const handleSend = async () => {
    if (!inputText.trim() || sending) return;

    const messageToSend = inputText.trim();
    setInputText('');
    setSending(true);

    // Optimistic message
    const optimisticMsg = {
      _id: `temp-${Date.now()}`,
      senderId: { _id: currentUser._id, fullName: currentUser.fullName, profileImageUrl: currentUser.profileImageUrl },
      receiverId: { _id: targetUserId, fullName: user.fullName },
      message: messageToSend,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const res = await chatApi.sendMessage({
        receiverId: targetUserId,
        message: messageToSend,
      });
      if (res.success && res.data) {
        // Replace temp message with server response
        setMessages((prev) =>
          prev.map((m) => (m._id === optimisticMsg._id ? res.data : m))
        );
      }
    } catch (error) {
      console.error('Send message error:', error);
    } finally {
      setSending(false);
    }
  };

  const formatMessageTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessageItem = ({ item }) => {
    const isOutgoing = item.senderId?._id?.toString() === currentUser?._id?.toString();

    return (
      <View
        style={[
          styles.messageRow,
          isOutgoing ? styles.messageRowOutgoing : styles.messageRowIncoming,
        ]}
      >
        {!isOutgoing && (
          <Avatar
            uri={user?.profileImageUrl}
            name={user?.fullName || 'Doctor'}
            size={36}
            style={styles.messageAvatar}
          />
        )}

        <View style={styles.messageBubbleWrapper}>
          {item.sharedPostId ? (
            <SharedPostBubble
              post={item.sharedPostId}
              isOutgoing={isOutgoing}
              onViewPost={(postToView) => {
                setSelectedPost(postToView);
              }}
            />
          ) : (
            <View
              style={[
                styles.messageBubble,
                isOutgoing ? styles.outgoingBubble : styles.incomingBubble,
              ]}
            >
              <Text
                style={[
                  typography.b1,
                  styles.messageText,
                  isOutgoing ? styles.outgoingMessageText : styles.incomingMessageText,
                ]}
              >
                {item.message}
              </Text>
            </View>
          )}

          <Text
            style={[
              typography.caption,
              styles.messageTimestamp,
              isOutgoing ? styles.timestampRight : styles.timestampLeft,
            ]}
          >
            {formatMessageTime(item.createdAt)}
          </Text>
        </View>

        {isOutgoing && (
          <Avatar
            uri={currentUser?.profileImageUrl}
            name={currentUser?.fullName || 'You'}
            size={36}
            style={styles.messageAvatarRight}
          />
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Chat Header (44px Avatar + Name + Specialty) */}
      <View style={styles.chatHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <Avatar
          uri={user?.profileImageUrl}
          name={user?.fullName || 'Doctor'}
          size={44}
        />

        <View style={styles.headerMeta}>
          <Text style={[typography.h3, styles.headerName]} numberOfLines={1}>
            {user?.fullName || 'Doctor'}
          </Text>
          <Text style={[typography.caption, styles.headerStatus]} numberOfLines={1}>
            {user?.occupation || 'Medical Practitioner'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerInfoBtn}
          onPress={() => navigation.navigate('DiscoverSearch')}
          activeOpacity={0.7}
        >
          <Icon name="search" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {loading && messages.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[typography.b2, styles.loadingText]}>Loading conversation...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item._id}
            renderItem={renderMessageItem}
            contentContainerStyle={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyConversation}>
                <Text style={[typography.b1, styles.emptyText]}>
                  Send a message to start collaborating with {user?.fullName}.
                </Text>
              </View>
            }
          />
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.chatTextInput}
            placeholder="Type a message..."
            placeholderTextColor={colors.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              inputText.trim().length === 0 && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={inputText.trim().length === 0 || sending}
            activeOpacity={0.8}
          >
            {sending ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Icon name="paper-plane" size={18} color={colors.white} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Shared Post Full Preview Modal */}
      <Modal
        visible={!!selectedPost}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedPost(null)}
      >
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={[typography.h3, styles.modalTitle]}>Shared Clinical Post</Text>
              <TouchableOpacity
                onPress={() => setSelectedPost(null)}
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
              >
                <Icon name="close" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {selectedPost && (
              <ScrollView contentContainerStyle={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* Author row */}
                <View style={styles.modalAuthorRow}>
                  <Avatar
                    uri={selectedPost.authorId?.profileImageUrl}
                    name={selectedPost.authorId?.fullName || 'Doctor'}
                    size={48}
                  />
                  <View style={styles.modalAuthorMeta}>
                    <Text style={[typography.h3, styles.modalAuthorName]}>
                      {selectedPost.authorId?.fullName || 'Dr. Medical Colleague'}
                    </Text>
                    <Text style={[typography.b2, styles.modalAuthorSpecialty]}>
                      {selectedPost.authorId?.occupation || 'Healthcare Specialist'}
                    </Text>
                  </View>
                </View>

                {/* Content text */}
                {selectedPost.content ? (
                  <Text style={[typography.b1, styles.modalPostContent]}>
                    {selectedPost.content}
                  </Text>
                ) : null}

                {/* Images */}
                {selectedPost.images && selectedPost.images.length > 0 && (
                  <View style={styles.modalImagesContainer}>
                    {selectedPost.images.map((imgUri, idx) => (
                      <Image
                        key={idx}
                        source={{ uri: imgUri }}
                        style={styles.modalPostImage}
                        resizeMode="cover"
                      />
                    ))}
                  </View>
                )}

                {/* Post Stats */}
                <View style={styles.modalStatsRow}>
                  <View style={styles.modalStatItem}>
                    <Icon name="heart" size={16} color={colors.textSecondary} />
                    <Text style={styles.modalStatText}>{selectedPost.likesCount || 0} Likes</Text>
                  </View>
                  <View style={styles.modalStatItem}>
                    <Icon name="share" size={16} color={colors.textSecondary} />
                    <Text style={styles.modalStatText}>{selectedPost.sharesCount || 0} Shares</Text>
                  </View>
                </View>
              </ScrollView>
            )}
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  headerMeta: {
    flex: 1,
    marginLeft: 10,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerStatus: {
    fontSize: 12,
    color: colors.primaryDark,
    fontWeight: '500',
  },
  headerInfoBtn: {
    padding: 6,
  },
  keyboardView: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  messageRow: {
    flexDirection: 'row',
    marginVertical: 6,
    alignItems: 'flex-end',
  },
  messageRowIncoming: {
    justifyContent: 'flex-start',
  },
  messageRowOutgoing: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    marginRight: 8,
    marginBottom: 16,
  },
  messageAvatarRight: {
    marginLeft: 8,
    marginBottom: 16,
  },
  messageBubbleWrapper: {
    maxWidth: '75%',
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
  },
  incomingBubble: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  outgoingBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  incomingMessageText: {
    color: colors.textPrimary,
  },
  outgoingMessageText: {
    color: colors.white,
    fontWeight: '500',
  },
  messageTimestamp: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  timestampLeft: {
    textAlign: 'left',
    marginLeft: 4,
  },
  timestampRight: {
    textAlign: 'right',
    marginRight: 4,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 10,
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#B2E5E5',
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
  emptyConversation: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalAuthorMeta: {
    marginLeft: 12,
  },
  modalAuthorName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalAuthorSpecialty: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalPostContent: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  modalImagesContainer: {
    gap: 12,
    marginBottom: 16,
  },
  modalPostImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: colors.surfaceWarm,
  },
  modalStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modalStatText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
