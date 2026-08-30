# DocConnect — Setup & Architecture Guide

## Overview
**DocConnect** is a healthcare-networking mobile application built on a full MERN + React Native stack (Expo Dev Client / Prebuild), designed for verified medical professionals to connect, discuss clinical insights, and collaborate.

---

## 1. Prerequisites
- **Node.js**: v18+ LTS
- **MongoDB**: MongoDB Atlas connection string or local `mongodb://127.0.0.1:27017/docconnect`
- **Firebase Project**: Firebase Phone Authentication enabled (Test numbers configured)
- **Cloudinary**: Cloudinary account for medical image uploads
- **Android Device / Emulator**: Running Android 10+ (API 29+)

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
   MONGO_URI=mongodb+srv://<USER>:<PASSWORD>@cluster0.k1f0stp.mongodb.net/?appName=Cluster0

   # Firebase Admin SDK Credentials
   FIREBASE_PROJECT_ID=docconnect-11aa4
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@docconnect-11aa4.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

   # Cloudinary Media Storage
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. Run database seed:
   ```bash
   npm run seed
   ```
   *Creates 5 verified doctors, posts with multiple clinical images, connections, and sample chat messages.*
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
3. Set your local LAN IP in `mobile/.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:5000/api/v1
   EXPO_PUBLIC_AUTH_MOCK=false
   ```
4. Start the Expo development server:
   ```bash
   npx expo start
   ```

---

## 4. Firebase Phone Authentication & Test Credentials

To allow instant testing and verification without SMS billing or carrier delays:
- **Test Phone Number**: `+919360658599`
- **Test OTP Code**: `123456`

### Auth Architecture
- In production / preview builds, Firebase Phone Auth test credentials allow instant deterministic login into the verified doctors network.
- Development mock fallback is strictly gated by `EXPO_PUBLIC_AUTH_MOCK=true` (OFF by default).

---

## 5. Critical Technical Workarounds & Architecture

### A. Windows SRV DNS Resolution Workaround (`dns.setServers`)
- **Problem**: Node.js `dns.lookup` on Windows systems frequently fails resolving MongoDB Atlas `mongodb+srv://` connection strings with `querySrv ENOTFOUND` errors when system DNS servers drop or timeout on SRV records.
- **Fix**: Both `backend/src/config/db.js` and `backend/src/seed/index.js` explicitly configure Google Public DNS before connecting:
  ```javascript
  const dns = require('dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
  ```

### B. Android Cleartext HTTP Traffic for LAN Testing
- **Problem**: Android 9+ (API level 28+) disables unencrypted HTTP cleartext traffic by default, blocking local LAN connections to `http://192.168.x.x:5000`.
- **Fix**: Created an Expo config plugin at `mobile/plugins/withCleartextTraffic.js` registered in `mobile/app.json`:
  ```javascript
  const { withAndroidManifest } = require('@expo/config-plugins');
  module.exports = (config) => {
    return withAndroidManifest(config, (config) => {
      config.modResults.manifest.application[0].$['android:usesCleartextTraffic'] = 'true';
      return config;
    });
  };
  ```

### C. Device File URI Leakage Guard
- **Problem**: Image pickers yield temporary cache paths (`file:///data/user/0/...`) which become broken images if saved directly to MongoDB without uploading.
- **Fix**: `ProfileSetupScreen.js` and `CreatePostScreen.js` guard against `file://` URIs:
  - Validates that only Cloudinary URLs or data URLs are submitted.
  - On upload failure, warns the user and strips local file paths rather than saving corrupt database records.

### D. Chat Synchronization & Polling
- **Implementation**: Active chat threads in `ChatDetailScreen` poll the backend every 3.5 seconds.
- **Decision**: Provides predictable, reliable message delivery and read-receipt synchronization without WebSocket state overhead during mobile re-connection events.

---

## 6. Standalone Android APK Build

To generate the standalone release APK for submission via EAS:
```bash
npx eas build -p android --profile preview
```
*Builds a standalone Android `.apk` with embedded JS bundle and production configurations.*
