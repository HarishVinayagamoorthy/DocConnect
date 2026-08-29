let admin = null;
let firebaseApp = null;

try {
  admin = require('firebase-admin');
  const hasCreds = process.env.FIREBASE_PROJECT_ID && 
                   process.env.FIREBASE_CLIENT_EMAIL && 
                   process.env.FIREBASE_PRIVATE_KEY && 
                   process.env.FIREBASE_PROJECT_ID !== 'docconnect-demo';

  if (hasCreds) {
    try {
      const { cert } = require('firebase-admin/app');
      firebaseApp = admin.initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
      console.log('Firebase Admin SDK initialized successfully');
    } catch (e) {
      console.warn('Firebase Admin SDK credential initialization note:', e.message);
    }
  }
} catch (err) {
  console.warn('Firebase Admin SDK module note:', err.message);
}

module.exports = admin;
