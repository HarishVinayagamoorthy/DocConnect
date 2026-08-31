const Connection = require('../models/Connection');
const User = require('../models/User');

// @desc    Send a connection request
// @route   POST /api/v1/connections/request
// @access  Private
const sendConnectionRequest = async (req, res, next) => {
  try {
    const { recipientId } = req.body;
    const requesterId = req.user._id;

    if (!recipientId) {
      return res.status(400).json({ success: false, message: 'Recipient ID is required' });
    }

    if (requesterId.toString() === recipientId.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot connect with yourself' });
    }

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ success: false, message: 'Recipient user not found' });
    }

    // Check for existing connection in either direction
    let connection = await Connection.findOne({
      $or: [
        { requesterId, recipientId },
        { requesterId: recipientId, recipientId: requesterId },
      ],
    });

    if (connection) {
      if (connection.status === 'accepted') {
        return res.status(400).json({ success: false, message: 'Already connected' });
      }
      if (connection.status === 'pending') {
        return res.status(400).json({ success: false, message: 'Connection request is already pending' });
      }
      // If previously rejected, allow re-requesting
      connection.requesterId = requesterId;
      connection.recipientId = recipientId;
      connection.status = 'pending';
      await connection.save();
      return res.status(200).json({ success: true, data: connection });
    }

    connection = await Connection.create({
      requesterId,
      recipientId,
      status: 'pending',
    });

    res.status(201).json({ success: true, data: connection });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept a connection request
// @route   POST /api/v1/connections/:id/accept
// @access  Private
const acceptConnection = async (req, res, next) => {
  try {
    const connectionId = req.params.id;
    const currentUserId = req.user._id;

    let connection = await Connection.findById(connectionId);
    if (!connection) {
      // Check if user passed user ID instead of connection ID
      connection = await Connection.findOne({
        $or: [
          { requesterId: connectionId, recipientId: currentUserId },
          { requesterId: currentUserId, recipientId: connectionId },
        ],
      });
    }

    if (!connection) {
      return res.status(404).json({ success: false, message: 'Connection request not found' });
    }

    if (connection.status === 'accepted') {
      return res.status(200).json({ success: true, message: 'Connection already accepted', data: connection });
    }

    // Update connection status
    connection.status = 'accepted';
    await connection.save();

    // Atomically increment connectionsCount on both requester and recipient
    await Promise.all([
      User.findByIdAndUpdate(connection.requesterId, { $inc: { connectionsCount: 1 } }),
      User.findByIdAndUpdate(connection.recipientId, { $inc: { connectionsCount: 1 } }),
    ]);

    res.status(200).json({ success: true, data: connection });
  } catch (error) {
    next(error);
  }
};

// @desc    Get accepted connections (drives Connected Accounts & eligible chat list)
// @route   GET /api/v1/connections
// @access  Private
const getAcceptedConnections = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;

    const connections = await Connection.find({
      status: 'accepted',
      $or: [{ requesterId: currentUserId }, { recipientId: currentUserId }],
    })
      .populate('requesterId', 'fullName occupation profileImageUrl connectionsCount')
      .populate('recipientId', 'fullName occupation profileImageUrl connectionsCount')
      .sort({ updatedAt: -1 })
      .lean();

    // Map each connection to return the 'other' user profile
    const connectedUsers = connections.map((conn) => {
      const isRequester = conn.requesterId._id.toString() === currentUserId.toString();
      const otherUser = isRequester ? conn.recipientId : conn.requesterId;
      return {
        connectionId: conn._id,
        connectedAt: conn.updatedAt,
        user: otherUser,
      };
    });

    res.status(200).json({
      success: true,
      data: connectedUsers,
      count: connectedUsers.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pending connection requests
// @route   GET /api/v1/connections/pending
// @access  Private
const getPendingConnections = async (req, res, next) => {
  try {
    const currentUserId = req.user._id;

    const incoming = await Connection.find({
      recipientId: currentUserId,
      status: 'pending',
    })
      .populate('requesterId', 'fullName occupation profileImageUrl connectionsCount')
      .lean();

    const outgoing = await Connection.find({
      requesterId: currentUserId,
      status: 'pending',
    })
      .populate('recipientId', 'fullName occupation profileImageUrl connectionsCount')
      .lean();

    res.status(200).json({
      success: true,
      data: { incoming, outgoing },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Decline a connection request
// @route   POST /api/v1/connections/:id/decline
// @access  Private
const declineConnection = async (req, res, next) => {
  try {
    const connectionId = req.params.id;
    const currentUserId = req.user._id;

    let connection = await Connection.findById(connectionId);
    if (!connection) {
      connection = await Connection.findOne({
        recipientId: currentUserId,
        requesterId: connectionId,
      });
    }

    if (!connection) {
      return res.status(404).json({ success: false, message: 'Connection request not found' });
    }

    connection.status = 'rejected';
    await connection.save();

    res.status(200).json({ success: true, message: 'Connection request declined', data: connection });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendConnectionRequest,
  acceptConnection,
  declineConnection,
  getAcceptedConnections,
  getPendingConnections,
};
