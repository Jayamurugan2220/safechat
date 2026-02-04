import React, { useState, useEffect } from 'react';
import { auth } from '../services/firebase';
import { userAPI } from '../services/api';
import '../styles/SecurityCenter.css';

function SecurityCenter() {
  const [profile, setProfile] = useState(null);
  const [appLock, setAppLock] = useState('face-id');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      if (auth.currentUser) {
        const response = await userAPI.getProfile(auth.currentUser.uid);
        setProfile(response.data);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading Security Center...</div>;
  if (!profile) return <div className="error">Profile not found</div>;

  return (
    <div className="security-center-container">
      <h1>Security Center</h1>

      <div className="security-section">
        <h2>🔐 App Lock</h2>
        <div className="security-item">
          <label>Lock Method:</label>
          <select value={appLock} onChange={(e) => setAppLock(e.target.value)}>
            <option value="face-id">Face ID / Biometric</option>
            <option value="pin">PIN Code</option>
            <option value="password">Password</option>
          </select>
        </div>
      </div>

      <div className="security-section">
        <h2>📸 Screenshot & Recording</h2>
        <div className="security-item">
          <p>✓ Screenshots blocked in Safety Shield chats</p>
          <p>✓ Permission requests enabled</p>
          <p>✓ Recording notifications active</p>
        </div>
      </div>

      <div className="security-section">
        <h2>💬 Message Privacy</h2>
        <div className="security-item">
          <label>Default Disappearing Timer:</label>
          <select>
            <option value="0">Never disappear</option>
            <option value="3600">1 hour</option>
            <option value="86400">24 hours</option>
            <option value="604800">7 days</option>
          </select>
        </div>
      </div>

      <div className="security-section">
        <h2>👥 Identity Verification</h2>
        <div className="security-item">
          <p>Status: <strong>{profile.verified ? '✓ Verified' : '⏳ Pending'}</strong></p>
          <p>Accounts Created: {profile.accountsCreated?.length || 1}/2</p>
        </div>
      </div>

      <div className="security-section">
        <h2>🛡️ Safety Shield</h2>
        <div className="security-item">
          <p>Default Status: <strong>{profile.safetyShield ? 'ON' : 'OFF'}</strong></p>
          <button className="toggle-btn">
            {profile.safetyShield ? 'Turn Off' : 'Turn On'} Safety Shield
          </button>
        </div>
      </div>

      <div className="security-section">
        <h2>📱 Devices & Sessions</h2>
        <div className="security-item">
          <p>Current Device: Active</p>
          <button className="logout-btn">Log Out Other Devices</button>
        </div>
      </div>
    </div>
  );
}

export default SecurityCenter;
