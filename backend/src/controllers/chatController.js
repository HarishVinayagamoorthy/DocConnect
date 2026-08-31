const Chat = require('../models/Chat');
const User = require('../models/User');
const Connection = require('../models/Connection');

// @desc    Get all conversations summary for Chat List screen
// @route   GET /api/v1/chats
// @access  Private
const getConversations = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;

    // Find all messages where current user is sender or receiver
    const messages = await Chat.find({
      $or: [{ senderId: currentUserId }, { receiverId: currentUserId }],
    })
      .sort({ createdAt: -1 })
      .populate('senderId', 'fullName occupation profileImageUrl')
      .populate('receiverId', 'fullName occupation profileImageUrl')
      .populate('sharedPostId', 'content images')
      .lean();

    // Group by conversation partner
    const conversationMap = new Map();

    messages.forEach((msg) => {
      const isSender = msg.senderId._id.toString() === currentUserId.toString();
      const partner = isSender ? msg.receiverId : msg.senderId;
      const partnerId = partner._id.toString();

      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          user: partner,
          lastMessage: msg.sharedPostId ? 'Shared a post' : (msg.message || 'Attachment'),
          lastMessageDate: msg.createdAt,
          unreadCount: 0,
        });
      }

      // Count unread if current user is receiver and message not read
      if (!isSender && !msg.read) {
        const conv = conversationMap.get(partnerId);
        conv.unreadCount += 1;
      }
    });

    const conversations = Array.from(conversationMap.values()).sort(
      (a, b) => new Date(b.lastMessageDate) - new Date(a.lastMessageDate)
    );

    res.status(200).json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get message thread with a specific user
// @route   GET /api/v1/chats/:userId
// @access  Private
const getChatThread = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;
    const otherUserId = req.params.userId;

    const messages = await Chat.find({
      $or: [
        { senderId: currentUserId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: currentUserId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('senderId', 'fullName occupation profileImageUrl')
      .populate('receiverId', 'fullName occupation profileImageUrl')
      .populate({
        path: 'sharedPostId',
        populate: {
          path: 'authorId',
          select: 'fullName occupation profileImageUrl',
        },
      })
      .lean();

    res.status(200).json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Send message or share post to one or multiple users
// @route   POST /api/v1/chats
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;
    const { receiverId, recipientIds, message, sharedPostId } = req.body;

    let targets = [];
    if (Array.isArray(recipientIds) && recipientIds.length > 0) {
      targets = recipientIds;
    } else if (receiverId) {
      targets = [receiverId];
    } else {
      return res.status(400).json({ success: false, message: 'Receiver ID or recipient IDs required' });
    }

    if (!message && !sharedPostId) {
      return res.status(400).json({ success: false, message: 'Message text or sharedPostId is required' });
    }

    // Verify accepted connection status for all target recipients
    for (const targetId of targets) {
      const isConnected = await Connection.findOne({
        status: 'accepted',
        $or: [
          { requesterId: currentUserId, recipientId: targetId },
          { requesterId: targetId, recipientId: currentUserId },
        ],
      });

      if (!isConnected) {
        return res.status(403).json({
          success: false,
          message: 'You must be connected to message this user.',
        });
      }
    }

    // Fan-out creation for multi-recipient sharing
    const createdMessages = await Promise.all(
      targets.map((targetId) =>
        Chat.create({
          senderId: currentUserId,
          receiverId: targetId,
          message: message || '',
          sharedPostId: sharedPostId || undefined,
          read: false,
        })
      )
    );

    const populatedMessages = await Promise.all(
      createdMessages.map((msg) =>
        Chat.findById(msg._id)
          .populate('senderId', 'fullName occupation profileImageUrl')
          .populate('receiverId', 'fullName occupation profileImageUrl')
          .populate({
            path: 'sharedPostId',
            populate: { path: 'authorId', select: 'fullName occupation profileImageUrl' },
          })
      )
    );

    res.status(201).json({
      success: true,
      data: populatedMessages.length === 1 ? populatedMessages[0] : populatedMessages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark conversation messages as read
// @route   PATCH /api/v1/chats/:userId/read
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;
    const senderUserId = req.params.userId;

    await Chat.updateMany(
      {
        senderId: senderUserId,
        receiverId: currentUserId,
        read: false,
      },
      {
        $set: { read: true },
      }
    );

    res.status(200).json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  getChatThread,
  sendMessage,
  markAsRead,
};
