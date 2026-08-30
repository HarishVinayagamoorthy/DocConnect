# DocConnect — Healthcare Networking Platform

DocConnect is a full-stack mobile application (React Native / Expo + Node.js/Express + MongoDB) designed for verified medical professionals to connect, discuss clinical insights, collaborate, and share cases.

---

## 📱 Features & 12 Screens Built to Exact Figma Spec

1. **Welcome Login** (`3:7468`) — Phone authentication with 🇮🇳 `+91` prefix, validation, and terms.
2. **OTP Verification** (`3:7430`) — 6-digit OTP verification boxes with 30-second cooldown timer.
3. **Profile Setup (Onboarding)** (`3:7386`) — 100px avatar picker with Cloudinary upload, full name, specialty/role, and guard against local `file://` URIs.
4. **Home** (`3:6613`) — DocConnect header, 120px current-user hero card with connection count pill, scrollable clinical feed with multi-image carousels, likes, and share triggers.
5. **Discover – All** (`3:6913`) — Search bar trigger, 2-column grid of 64px avatar doctor cards with "Connect" / "Message" actions.
6. **Discover – Search** (`3:6709`) — Real-time debounced search, "N profile matches" count, and single-column doctor rows.
7. **Connected Accounts** (`3:6811`) — "N connects" header with direct message action triggers.
8. **Chat List** (`3:7158`) — 50px avatars, latest message snippets, timestamps, and teal unread count badges.
9. **Chat Detail** (`3:7226`) — Message thread, polling real-time synchronization, and **SharedPostBubble** embedded post view.
10. **Share to Chat** (`3:7044`) — Multi-select bottom sheet with selection counter and fan-out direct delivery to multiple colleagues.
11. **Create Post** (`3:7349`) — Clean editor with dashed image trigger and doctor metadata.
12. **Create Post – Add Image** (`3:7299`) — Multi-image horizontal gallery preview and 4-thumbnail picker strip with Cloudinary upload.

---

## 🎨 Design Tokens

- **Primary**: `#02B6B6` (interactive elements, active states, CTAs)
- **Primary Dark**: `#027878` (headings, accents, brand logo)
- **Primary Light**: `#F1FAFA` (subtle cards, pills, highlights)
- **Text Primary**: `#29292B` (body text, titles)
- **Text Secondary**: `#7F7F80` (subtitles, captions, timestamps)
- **Border**: `#EEEEEF`
- **Background Light**: `#F8F8F9`
- **Surface Warm**: `#F0F0E8`
- **Surface Cream**: `#F5F5F0`
- **Typography**: DM Sans (Bold 24px H1, Bold 20px H2, Bold 16px H3, Medium 16px B1, Regular 14px B2, Bold 16px CTA)

---

## 🛠️ Quick Start

See [docs/SETUP.md](docs/SETUP.md) for full instructions and technical architectural notes.

### 1. Backend
```bash
cd backend
npm install
npm run seed
npm run dev
# Server runs at http://localhost:5000/api/v1
```

### 2. Mobile
```bash
cd mobile
npm install
npx expo start
```

### 3. Test Phone Credentials
- **Test Phone Number**: `+919360658599`
- **Test OTP Code**: `123456`

---

## 🔧 Key Engineering Solutions

1. **MongoDB Atlas Windows SRV DNS Fix**:
   - Node.js on Windows often fails resolving `mongodb+srv://` URIs due to local ISP DNS queries dropping SRV records.
   - Fixed by injecting `dns.setServers(['8.8.8.8', '8.8.4.4'])` in `db.js` and `seed/index.js`.
2. **Android Cleartext HTTP Traffic**:
   - Custom Expo Config Plugin (`plugins/withCleartextTraffic.js`) enforces `android:usesCleartextTraffic="true"` in the native `AndroidManifest.xml` for local LAN IP debugging.
3. **Data Hygiene & File URI Guards**:
   - Upload flows validate that only remote CDN (Cloudinary) or data URLs are saved to MongoDB, preventing device-local `file://` cache paths from leaking into permanent profile/post fields.
4. **Chat Synchronization**:
   - Implemented via a resilient 3.5-second polling loop in `ChatDetailScreen` and unread status clearing on thread mount.
