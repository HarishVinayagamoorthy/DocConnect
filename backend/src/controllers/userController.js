const User = require('../models/User');
const Connection = require('../models/Connection');

// @desc    Create new user profile or update existing
// @route   POST /api/v1/users
// @access  Private
const createUserProfile = async (req, res, next) => {
  try {
    const { mobileNumber, fullName, occupation, profileImageUrl } = req.body;
    const firebaseUid = req.firebaseUser?.uid;
    const phone = mobileNumber || req.firebaseUser?.phone_number || '';
    const cleanPhone = phone.replace(/[^0-9]/g, '');

    if (!firebaseUid) {
      return res.status(400).json({ success: false, message: 'Firebase UID missing' });
    }

    // Look for existing user by firebaseUid OR by phone variations
    let user = await User.findOne({
      $or: [
        { firebaseUid },
        ...(phone ? [
          { mobileNumber: phone },
          { mobileNumber: `+${cleanPhone}` },
          { mobileNumber: cleanPhone }
        ] : [])
      ]
    });

    if (user) {
      // Update existing profile
      user.firebaseUid = firebaseUid;
      if (fullName) user.fullName = fullName;
      if (occupation) user.occupation = occupation;
      if (profileImageUrl !== undefined) user.profileImageUrl = profileImageUrl;
      await user.save();
      return res.status(200).json({ success: true, data: user });
    }

    user = await User.create({
      firebaseUid,
      mobileNumber: phone || `+${cleanPhone}`,
      fullName,
      occupation,
      profileImageUrl: profileImageUrl || '',
      connectionsCount: 0,
    });

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    console.error('Error creating/updating user profile:', error);
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/v1/users/me
// @access  Private
const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(404).json({ success: false, message: 'User profile not found. Complete onboarding.' });
    }
    res.status(200).json({ success: true, data: req.user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with connection status (Discover & Search)
// @route   GET /api/v1/users?search=
// @access  Private
const getUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const currentUserId = req.user?._id;

    const query = {};
    if (currentUserId) {
      query._id = { $ne: currentUserId };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { fullName: regex },
        { occupation: regex },
      ];
    }

    const users = await User.find(query).select('-__v').lean();

    // If current user is logged in, attach connectionStatus
    if (currentUserId) {
      const connections = await Connection.find({
        $or: [
          { requesterId: currentUserId },
          { recipientId: currentUserId },
        ],
      }).lean();

      const connectionMap = {};
      connections.forEach((conn) => {
        const isRequester = conn.requesterId.toString() === currentUserId.toString();
        const otherId = isRequester ? conn.recipientId.toString() : conn.requesterId.toString();

        if (conn.status === 'accepted') {
          connectionMap[otherId] = 'accepted';
        } else if (conn.status === 'pending') {
          connectionMap[otherId] = isRequester ? 'pending' : 'incoming_pending';
        } else {
          connectionMap[otherId] = conn.status;
        }
      });

      const usersWithStatus = users.map((u) => ({
        ...u,
        connectionStatus: connectionMap[u._id.toString()] || 'none',
      }));

      return res.status(200).json({ success: true, data: usersWithStatus, count: usersWithStatus.length });
    }

    res.status(200).json({ success: true, data: users, count: users.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/v1/users/:id
// @access  Private
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-__v').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let connectionStatus = 'none';
    if (req.user) {
      const conn = await Connection.findOne({
        $or: [
          { requesterId: req.user._id, recipientId: user._id },
          { requesterId: user._id, recipientId: req.user._id },
        ],
      });
      if (conn) {
        if (conn.status === 'accepted') {
          connectionStatus = 'accepted';
        } else if (conn.status === 'pending') {
          connectionStatus = conn.requesterId.toString() === req.user._id.toString() ? 'pending' : 'incoming_pending';
        }
      }
    }

    res.status(200).json({ success: true, data: { ...user, connectionStatus } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUserProfile,
  getCurrentUser,
  getUsers,
  getUserById,
};
