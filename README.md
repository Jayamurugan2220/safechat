# SafeChat - Full-Stack Application

A modern, safe messaging and social platform combining WhatsApp, Instagram, and Snapchat features with enhanced safety controls.

## 📋 Project Structure

```
SafeChat/
├── backend/          # Node.js/Express API server
│   ├── server.js     # Main server file
│   ├── package.json  # Dependencies
│   └── .env.example  # Environment variables template
├── frontend/         # React web application
│   ├── src/
│   │   ├── pages/    # Page components
│   │   ├── services/ # API & Firebase services
│   │   ├── styles/   # CSS styling
│   │   ├── App.js    # Main app component
│   │   └── index.js  # Entry point
│   ├── public/       # Static files
│   └── package.json  # Dependencies
└── README.md         # This file
```

## 🚀 Features

### Core Messaging
- ✅ One-on-one encrypted chats
- ✅ Real-time messaging
- ✅ Per-user disappearing message timers
- ✅ Message history preservation

### Safety Features
- ✅ Real identity verification (age detection)
- ✅ Max 2 accounts per person
- ✅ Screenshot blocking in Safety Shield mode
- ✅ Permission-based screenshot requests
- ✅ Event logging for screenshot attempts
- ✅ Safety Shield chat activation

### Social Features
- ✅ Feed with posts and stories
- ✅ Privacy-level control (public, friends, friends-of-friends)
- ✅ Safety-filtered feed for teens
- ✅ Comments and likes
- ✅ User profiles

### Parent Controls
- ✅ Parent-teen account linking
- ✅ Parent dashboard with activity overview
- ✅ Contact approval system
- ✅ Time limit enforcement (future)

### Security
- ✅ Firebase Authentication
- ✅ Security Center dashboard
- ✅ App lock settings (Face ID / PIN / Password)
- ✅ Device & session management
- ✅ Encryption-ready

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Firebase Admin SDK** - Authentication & Firestore
- **Axios** - HTTP client
- **JWT** - Token management
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **React Router v6** - Navigation
- **Firebase SDK** - Authentication & Firestore
- **Axios** - HTTP client
- **React Icons** - Icon library

## 📦 Installation

### Prerequisites
- Node.js v16+ and npm
- Firebase project setup
- Git

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Add your Firebase credentials to .env
# FIREBASE_PROJECT_ID=your_project_id
# FIREBASE_PRIVATE_KEY=your_private_key
# FIREBASE_CLIENT_EMAIL=your_client_email

# Start development server
npm run dev
# or production
npm start
```

Server runs on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Add your Firebase config to .env
# REACT_APP_FIREBASE_API_KEY=...
# REACT_APP_FIREBASE_PROJECT_ID=...
# etc.

# Start development server
npm start
```

App runs on `http://localhost:3000`

## 🔑 Environment Variables

### Backend (.env)
```
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
JWT_SECRET=your_jwt_secret
NODE_ENV=development
PORT=5000
```

### Frontend (.env)
```
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_BACKEND_URL=http://localhost:5000
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/:uid` - Get user profile
- `PUT /api/users/:uid` - Update user profile

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages/:userId/:otherUserId` - Get conversation

### Permissions
- `POST /api/permissions/screenshot` - Request screenshot permission
- `POST /api/events/screenshot` - Log screenshot event

### Feed
- `POST /api/feed/posts` - Create post
- `GET /api/feed/:userId` - Get user feed

### Safety
- `POST /api/safety-shield/:userId` - Toggle Safety Shield
- `POST /api/parents/link` - Link parent account
- `GET /api/parents/dashboard/:parentEmail` - Get parent dashboard

## 🎨 Pages & Components

### User-Facing Pages
1. **Login/Register** - Authentication
2. **Home** - Hexagon grid navigation
3. **Chat** - One-on-one messaging with Safety Shield
4. **Feed** - Social feed with posts and stories
5. **Profile** - User profile view
6. **Security Center** - Privacy and security settings

## 🔒 Safety Features Explained

### Identity Verification
- Users register with real name and DOB
- System calculates age band (teen/adult)
- Maximum 2 accounts per verified identity

### Safety Shield Mode
- Blocks screenshots by default
- Requires explicit permission to capture
- Time-limited permissions (30s, 5 min, etc.)
- Event logging of all capture attempts
- Watermarking on media

### Screenshot Protection
1. User requests permission
2. Other user approves (with time limit)
3. Screenshot is logged with timestamp
4. Watermark applied to captured content

### Teen Protection
- Friend-of-friend messaging only
- Filtered feed (no 18+ content)
- Parent account linking
- Activity monitoring dashboard
- Auto-unlink at age 18

## 🧪 Testing the App

1. Create accounts with different ages
2. Send messages between users
3. Test Safety Shield toggle
4. Request and grant screenshot permissions
5. Create posts with different privacy levels
6. Verify feed filtering by age

## 📊 User Data Structure (Firestore)

### Users Collection
```javascript
{
  uid: string,
  email: string,
  displayName: string,
  dateOfBirth: string,
  ageBand: 'teen' | 'adult',
  verified: boolean,
  safetyShield: boolean,
  disappearingMessageTimer: number,
  accountsCreated: Array,
  parentEmail: string (optional),
  createdAt: timestamp
}
```

### Messages Collection
```javascript
{
  senderId: string,
  receiverId: string,
  content: string,
  type: 'text' | 'image' | 'voice' | 'video',
  encryptionKey: string,
  read: boolean,
  disappeared: boolean,
  disappearTime: timestamp,
  createdAt: timestamp
}
```

### Posts Collection
```javascript
{
  userId: string,
  content: string,
  imageUrl: string (optional),
  privacyLevel: 'public' | 'friends' | 'friends-of-friends' | 'private',
  likes: Array<string>,
  comments: Array,
  createdAt: timestamp
}
```

## 🚀 Deployment

### Backend (Heroku, AWS, GCP)
```bash
# Push to deployment platform
git push heroku main
```

### Frontend (Vercel, Netlify)
```bash
npm run build
# Deploy the build folder
```

## 🐛 Known Limitations (MVP)

- End-to-end encryption not yet fully implemented
- Real screenshot blocking requires client-side implementation
- Push notifications not configured
- File upload for images/videos requires storage setup
- Group chats in development

## 🔄 Future Roadmap

- **V1.5**: In-chat games, ML-based content filtering
- **V2.0**: Video call recording, advanced themes
- **V2.5**: AR filters, international expansion
- **V3.0**: Cryptocurrency rewards, blockchain verification

## 📝 License

Proprietary - SafeChat 2026

## 👥 Support

For issues and feature requests, create an issue in the repository.

---

**SafeChat** - Real people. Safe chats. Proof that stays. 🛡️
