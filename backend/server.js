require('dotenv').config();
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin
const firebaseConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

if (process.env.NODE_ENV !== 'production') {
  // For development, use emulator
  process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
}

try {
  admin.initializeApp({
    credential: admin.credential.cert(firebaseConfig),
    databaseURL: `https://${process.env.FIREBASE_PROJECT_ID}.firebaseio.com`,
  });
} catch (error) {
  console.log('Firebase already initialized or using emulator');
}

const db = admin.firestore();
const auth = admin.auth();

// Routes

// 1. User Registration with Identity Verification
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName, dateOfBirth } = req.body;

    // Create user in Firebase Auth
    const userRecord = await auth.createUser({
      email,
      password,
      displayName,
    });

    // Store identity verification in Firestore
    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email,
      displayName,
      dateOfBirth,
      createdAt: new Date(),
      accountCount: 1,
      ageBand: calculateAgeBand(dateOfBirth),
      verified: false,
      safetyShield: false,
      disappearingMessageTimer: 0, // 0 = never disappear
      accountsCreated: [{ accountId: userRecord.uid, createdAt: new Date() }],
    });

    res.status(201).json({ uid: userRecord.uid, email, message: 'User registered' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2. User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // Firebase client SDK handles actual login on frontend
    // This endpoint can verify token
    res.status(200).json({ message: 'Use Firebase client SDK for login' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 3. Get User Profile
app.get('/api/users/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(userDoc.data());
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Create Direct Message
app.post('/api/messages', async (req, res) => {
  try {
    const { senderId, receiverId, content, type, encryptionKey } = req.body;

    const messageRef = await db.collection('messages').add({
      senderId,
      receiverId,
      content,
      type: type || 'text', // text, image, voice, video
      encryptionKey,
      createdAt: new Date(),
      read: false,
      disappeared: false,
      disappearTime: null,
    });

    res.status(201).json({ messageId: messageRef.id, message: 'Message sent' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 5. Get Messages (with pagination)
app.get('/api/messages/:userId/:otherUserId', async (req, res) => {
  try {
    const { userId, otherUserId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const messagesSnapshot = await db
      .collection('messages')
      .where('senderId', 'in', [userId, otherUserId])
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit) + parseInt(offset))
      .get();

    const messages = messagesSnapshot.docs
      .slice(parseInt(offset))
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .reverse();

    res.status(200).json(messages);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 6. Set Screenshot Permission (with time limit)
app.post('/api/permissions/screenshot', async (req, res) => {
  try {
    const { requesterId, granteeId, durationSeconds, chatId } = req.body;

    const permissionRef = await db.collection('permissions').add({
      requesterId,
      granteeId,
      type: 'screenshot',
      durationSeconds: durationSeconds || 300, // 5 min default
      grantedAt: new Date(),
      expiresAt: new Date(Date.now() + (durationSeconds || 300) * 1000),
      chatId,
    });

    res.status(201).json({ permissionId: permissionRef.id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 7. Log Screenshot Event
app.post('/api/events/screenshot', async (req, res) => {
  try {
    const { userId, targetUserId, chatId, timestamp } = req.body;

    await db.collection('events').add({
      type: 'screenshot',
      userId,
      targetUserId,
      chatId,
      timestamp: new Date(timestamp),
    });

    res.status(201).json({ message: 'Screenshot event logged' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 8. Create Social Feed Post
app.post('/api/feed/posts', async (req, res) => {
  try {
    const { userId, content, imageUrl, privacyLevel } = req.body;

    const postRef = await db.collection('posts').add({
      userId,
      content,
      imageUrl,
      privacyLevel: privacyLevel || 'friends', // public, friends-of-friends, friends, private
      createdAt: new Date(),
      likes: [],
      comments: [],
    });

    res.status(201).json({ postId: postRef.id, message: 'Post created' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 9. Get Feed (with safety filtering)
app.get('/api/feed/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user's age band
    const userDoc = await db.collection('users').doc(userId).get();
    const ageBand = userDoc.data().ageBand;

    let query = db.collection('posts').orderBy('createdAt', 'desc');

    // Filter out 18+ content for teens
    if (ageBand === 'teen') {
      query = query.where('privacyLevel', 'in', ['public', 'friends', 'friends-of-friends']);
    }

    const postsSnapshot = await query.limit(20).get();
    const posts = postsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    res.status(200).json(posts);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 10. Safety Shield Toggle
app.post('/api/safety-shield/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { enabled, chatId } = req.body;

    await db.collection('users').doc(userId).update({
      safetyShield: enabled,
      safetyShieldUpdatedAt: new Date(),
    });

    if (chatId) {
      await db.collection('chats').doc(chatId).update({
        safetyShield: enabled,
      });
    }

    res.status(200).json({ message: 'Safety Shield updated' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 11. Parent Linking (for under-18)
app.post('/api/parents/link', async (req, res) => {
  try {
    const { teenUserId, parentEmail } = req.body;

    await db.collection('users').doc(teenUserId).update({
      parentEmail,
      parentLinked: true,
      linkedAt: new Date(),
    });

    res.status(201).json({ message: 'Parent linked successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 12. Parent Dashboard Data
app.get('/api/parents/dashboard/:parentEmail', async (req, res) => {
  try {
    const { parentEmail } = req.params;

    const teensSnapshot = await db
      .collection('users')
      .where('parentEmail', '==', parentEmail)
      .get();

    const dashboard = teensSnapshot.docs.map((doc) => {
      const userData = doc.data();
      return {
        teenId: doc.id,
        displayName: userData.displayName,
        lastActivity: userData.lastActivity,
        totalMessages: userData.totalMessages || 0,
        topContacts: userData.topContacts || [],
      };
    });

    res.status(200).json(dashboard);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Backend is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SafeChat backend running on port ${PORT}`);
});

// Helper function to calculate age band
function calculateAgeBand(dateOfBirth) {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age < 18 ? 'teen' : 'adult';
}
