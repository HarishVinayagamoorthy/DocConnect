const admin = require('../config/firebaseAdmin');
const User = require('../models/User');

const firebaseAuthVerify = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized, token missing' });
  }

  const token = authHeader.split(' ')[1];

  try {
    let decodedUid = null;
    let decodedPhone = null;

    const hasActiveFirebaseAdmin = admin && admin.apps && admin.apps.length > 0;

    if (hasActiveFirebaseAdmin && !token.startsWith('mock-token-')) {
      try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        decodedUid = decodedToken.uid;
        decodedPhone = decodedToken.phone_number;
        req.firebaseUser = decodedToken;
      } catch (err) {
        console.error('Firebase token verification failed:', err.message);
        return res.status(401).json({ success: false, message: 'Unauthorized, invalid token' });
      }
    } else {
      // Mock / Dev token parsing
      decodedUid = token.replace('mock-token-', '');
      // If token contains phone number
      const matchPhone = token.match(/\d{10,12}/);
      decodedPhone = matchPhone ? (matchPhone[0].startsWith('+') ? matchPhone[0] : `+${matchPhone[0]}`) : '+919876543210';
      req.firebaseUser = { uid: decodedUid, phone_number: decodedPhone };
    }

    // Look up MongoDB user by firebaseUid OR by mobileNumber
    let user = await User.findOne({ firebaseUid: decodedUid });
    if (!user && decodedPhone) {
      user = await User.findOne({
        $or: [
          { mobileNumber: decodedPhone },
          { mobileNumber: decodedPhone.replace('+', '') },
          { mobileNumber: `+${decodedPhone.replace('+', '')}` },
        ],
      });
    }

    if (user) {
      req.user = user;
    }

    // Allow onboarding endpoints (POST /users and POST /uploads) before user document is in MongoDB
    const isProfileCreation = req.baseUrl === '/api/v1/users' && req.method === 'POST';
    const isUpload = req.baseUrl === '/api/v1/uploads';
    if (!user && !isProfileCreation && !isUpload && req.path !== '/me') {
      return res.status(401).json({ success: false, message: 'User profile not found. Complete onboarding first.' });
    }

    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
};

module.exports = { firebaseAuthVerify };
