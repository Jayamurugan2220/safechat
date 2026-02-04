import React, { useState, useEffect } from 'react';
import { auth } from '../services/firebase';
import { feedAPI } from '../services/api';
import '../styles/Feed.css';

function Feed() {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      if (auth.currentUser) {
        const response = await feedAPI.getFeed(auth.currentUser.uid);
        setPosts(response.data);
      }
    } catch (error) {
      console.error('Error loading feed:', error);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setLoading(true);
    try {
      await feedAPI.createPost({
        userId: auth.currentUser.uid,
        content: newPostContent,
        privacyLevel: 'friends',
      });

      setNewPostContent('');
      loadFeed();
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feed-container">
      <div className="feed-header">
        <h1>SafeChat Feed</h1>
      </div>

      <div className="create-post-card">
        <form onSubmit={handleCreatePost}>
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="What's on your mind?"
            rows="3"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Posting...' : 'Post'}
          </button>
        </form>
      </div>

      <div className="posts-list">
        {posts.length === 0 ? (
          <p className="no-posts">No posts yet. Be the first to post!</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="post-card">
              <div className="post-header">
                <strong>{post.userId}</strong>
                <span className="privacy-badge">{post.privacyLevel}</span>
              </div>
              <p className="post-content">{post.content}</p>
              {post.imageUrl && <img src={post.imageUrl} alt="post" />}
              <div className="post-actions">
                <button className="like-btn">👍 {post.likes.length}</button>
                <button className="comment-btn">💬 {post.comments.length}</button>
              </div>
              <small>{new Date(post.createdAt).toLocaleString()}</small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Feed;
