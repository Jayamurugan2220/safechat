import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { auth } from '../services/firebase';
import { messageAPI } from '../services/api';
import '../styles/Chat.css';

function Chat() {
  const { recipientId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [safetyShield, setSafetyShield] = useState(false);
  const [screenshotPermission, setScreenshotPermission] = useState(false);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 2000); // Poll for new messages
    return () => clearInterval(interval);
  }, [recipientId]);

  const loadMessages = async () => {
    try {
      if (auth.currentUser) {
        const response = await messageAPI.getMessages(auth.currentUser.uid, recipientId);
        setMessages(response.data);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setLoading(true);
    try {
      await messageAPI.sendMessage({
        senderId: auth.currentUser.uid,
        receiverId: recipientId,
        content: newMessage,
        type: 'text',
      });

      setNewMessage('');
      loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestScreenshotPermission = async () => {
    try {
      await messageAPI.sendMessage({
        senderId: auth.currentUser.uid,
        receiverId: recipientId,
        content: 'Screenshot permission requested',
        type: 'permission_request',
      });
      alert('Screenshot permission requested');
    } catch (error) {
      console.error('Error requesting permission:', error);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat with {recipientId}</h2>
        <div className="chat-controls">
          <button
            className={`safety-btn ${safetyShield ? 'active' : ''}`}
            onClick={() => setSafetyShield(!safetyShield)}
            title="Toggle Safety Shield"
          >
            🛡️ Safety Shield
          </button>
          {safetyShield && (
            <button
              className="permission-btn"
              onClick={requestScreenshotPermission}
              title="Request screenshot permission"
            >
              📸 Request Permission
            </button>
          )}
        </div>
      </div>

      <div className="messages-list">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`message ${msg.senderId === auth.currentUser.uid ? 'sent' : 'received'}`}
          >
            <p>{msg.content}</p>
            <small>{new Date(msg.createdAt).toLocaleTimeString()}</small>
            {safetyShield && msg.senderId !== auth.currentUser.uid && (
              <span className="shield-badge">🔒 Protected</span>
            )}
          </div>
        ))}
      </div>

      <form className="message-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          {loading ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

export default Chat;
