import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { FiMessageCircle, FiFeed, FiShield, FiSettings, FiUser, FiLogOut } from 'react-icons/fi';
import '../styles/Home.css';

function Home() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.currentUser) {
      setUser(auth.currentUser);
    }
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const navigationItems = [
    { icon: FiMessageCircle, label: 'Chats', path: '/chats' },
    { icon: FiFeed, label: 'Feed', path: '/feed' },
    { icon: FiShield, label: 'Safety Shield', path: '/safety' },
    { icon: FiSettings, label: 'Security Center', path: '/security' },
    { icon: FiUser, label: 'Profile', path: `/profile/${user?.uid}` },
  ];

  return (
    <div className="home-container">
      <header className="header">
        <h1>SafeChat</h1>
        <p>Real people. Safe chats. Proof that stays.</p>
      </header>

      <div className="hexagon-grid">
        {navigationItems.map((item) => (
          <div
            key={item.label}
            className="hexagon-tile"
            onClick={() => navigate(item.path)}
          >
            <item.icon size={40} />
            <p>{item.label}</p>
          </div>
        ))}
      </div>

      <div className="user-info">
        <p>Welcome, {user?.displayName || user?.email}</p>
        <button className="logout-btn" onClick={handleLogout}>
          <FiLogOut /> Log Out
        </button>
      </div>
    </div>
  );
}

export default Home;
