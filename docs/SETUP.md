# DocConnect — Setup & Architecture Guide

## Overview
**DocConnect** is a healthcare-networking mobile application built on a full MERN + React Native stack (Expo Dev Client / Prebuild), designed for verified medical professionals to connect, discuss clinical insights, and collaborate.

---

## 1. Prerequisites
- **Node.js**: v18+ LTS
- **MongoDB**: MongoDB Atlas connection string or local `mongodb://127.0.0.1:27017/docconnect`
- **Firebase Project**: Firebase Phone Authentication enabled
- **Cloudinary**: Free or paid account for medical image uploads

---

## 2. Backend Setup & Run

1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/docconnect

   # Firebase Admin SDK Credentials
   FIREBASE_PROJECT_ID=docconnect-demo
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk@docconnect-demo.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

   # Cloudinary Media Storage
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. Run database seed (creates 5 verified doctors, posts with multiple images, connections, and sample chat messages):
   ```bash
   npm run seed
   ```
5. Start the backend API:
   ```bash
   npm run dev
   # Server runs at http://localhost:5000/api/v1
   ```

---

## 3. Mobile (React Native / Expo) Setup

1. Navigate to `mobile/`:
   ```bash
   cd mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npx expo start
   ```

### Connecting to Backend
- **Android Emulator**: Automatically uses `http://10.0.2.2:5000/api/v1`
- **Physical Device / Custom Host**: Set `EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:5000/api/v1` in `mobile/.env`.

---

## 4. Firebase Phone Authentication & Test Numbers

To allow instant testing without real SMS billing:
- **Test Phone Number**: `+91 9876543210` (or `+91 1234567890`)
- **Test OTP Code**: `123456`

### Auth Architecture Note
- The real Firebase Phone Auth path using Firebase Console test numbers is enabled.
- The mock fallback is strictly gated behind `EXPO_PUBLIC_AUTH_MOCK=true` (OFF by default) and excluded from production/APK builds.

---

## 5. Architectural Trade-offs & Decisions

### Real-Time Chat Polling
- **Implementation**: Refetches active thread every 3.5 seconds while `ChatDetailScreen` is focused.
- **Trade-off Decision**: Polling provides resilient message delivery and sync without requiring complex WebSocket/Socket.IO server infrastructure under tight deadlines.

### Atomic Connection Count Increment
- When `POST /api/v1/connections/:id/accept` succeeds, both the requester's and recipient's `connectionsCount` are updated atomically via `$inc: { connectionsCount: 1 }`.

### Cloudinary Image Flow
- `POST /api/v1/uploads` handles image asset payloads from `expo-image-picker` for both Profile Setup avatars and Create Post image galleries, returning secure URLs persisted to MongoDB.

---

## 6. Android APK Build

To build the standalone release APK:
```bash
# Using EAS Build:
npx eas build -p android --profile preview

# Or Local Prebuild:
npx expo run:android --variant release
```
