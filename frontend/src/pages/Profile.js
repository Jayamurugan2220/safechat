import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { userAPI } from '../services/api';
import '../styles/Profile.css';

function Profile() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      const response = await userAPI.getProfile(userId);
      setProfile(response.data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!profile) return <div className="error">Profile not found</div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.displayName?.charAt(0).toUpperCase()}
        </div>
        <h1>{profile.displayName}</h1>
        <p className="age-band">{profile.ageBand === 'teen' ? '🔒 Teen' : '✓ 18+'}</p>
      </div>

      <div className="profile-info">
        <div className="info-item">
          <label>Email:</label>
          <p>{profile.email}</p>
        </div>
        <div className="info-item">
          <label>Verified:</label>
          <p>{profile.verified ? '✓ Real Identity Verified' : '⏳ Pending Verification'}</p>
        </div>
        <div className="info-item">
          <label>Member Since:</label>
          <p>{new Date(profile.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="profile-actions">
        <button className="message-btn">💬 Send Message</button>
        <button className="add-friend-btn">➕ Add Friend</button>
      </div>
    </div>
  );
}

export default Profile;
