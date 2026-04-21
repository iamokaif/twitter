import { useState, useEffect } from 'react';
import './App.css';

const DefaultAvatar = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
  </svg>
);

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [tweets, setTweets] = useState([]);

  const [newTweet, setNewTweet] = useState('');
  
  const [editingTweet, setEditingTweet] = useState(null);
  const [editText, setEditText] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [bioInput, setBioInput] = useState(user?.bio || '');
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [view, setView] = useState('home');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const fetchTweets = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/tweets');
      const data = await res.json();
      if (Array.isArray(data)) setTweets(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTweets(); }, []);
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegistering ? { name, email, password } : { email, password };

    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (isRegistering) {
        if(res.ok) {
           alert("Account created! Please log in.");
           setIsRegistering(false);
        } else {
           alert(data.message || "Registration failed");
        }
      } else if (data.token) {
        setToken(data.token);
        setUser(data.user);
        setBioInput(data.user.bio || ''); // Setup bio state on login
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => {
    setToken(''); setUser(null); setView('home');
    localStorage.removeItem('token'); localStorage.removeItem('user');
  };

  const handleUpdateProfile = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': token },
        body: JSON.stringify({ name: nameInput, bio: bioInput })
      });
      const updatedUser = await res.json();
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setIsEditingProfile(false);
    } catch (err) { console.error("Failed to update profile", err); }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!newTweet.trim()) return;
    
    await fetch('http://localhost:5000/api/tweets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': token },
      body: JSON.stringify({ text: newTweet })
    });
    setNewTweet('');
    fetchTweets(); 
  };

  const handleUpdateTweet = async (id) => {
    if (!editText.trim()) return;
    await fetch(`http://localhost:5000/api/tweets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': token },
      body: JSON.stringify({ text: editText })
    });
    setEditingTweet(null);
    fetchTweets();
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/api/tweets/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': token }
    });
    fetchTweets(); 
  };

  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-logo">𝕏</div>
          <h1 style={{ marginBottom: '30px', fontSize: '28px' }}>
            {isRegistering ? 'Join today.' : 'Happening now'}
          </h1>
          <form onSubmit={handleAuth}>
            {isRegistering && <input className="auth-input" type="text" placeholder="Full Name" onChange={e => setName(e.target.value)} required />}
            <input className="auth-input" type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} required />
            <input className="auth-input" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
            <button type="submit" className="btn" style={{ marginTop: '10px' }}>
              {isRegistering ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <div style={{ marginTop: '30px', fontSize: '15px', color: 'var(--text-muted)' }}>
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}
            <button onClick={() => setIsRegistering(!isRegistering)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>
              {isRegistering ? 'Sign in' : 'Sign up'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const userHandle = user?.email ? user.email.split('@')[0] : 'user';
  const displayTweets = view === 'profile' ? tweets.filter(t => t.user?._id === user._id) : tweets;

  return (
    <div className="app-wrapper">
      <main className="main-column">
        
        <header className="page-header">
          <div className="header-top">
            <h2>{view === 'home' ? 'Home' : user?.name}</h2>
            <div className="auth-logo" style={{ fontSize: '24px', margin: 0 }}>𝕏</div>
          </div>
          <div className="tabs">
            <div className={`tab ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')}>For you</div>
            <div className={`tab ${view === 'profile' ? 'active' : ''}`} onClick={() => setView('profile')}>Profile</div>
          </div>
        </header>

        {view === 'profile' ? (
          <div className="profile-section">
            <div className="profile-banner"></div>
            <div className="profile-info">
              <div className="profile-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {isEditingProfile ? (
                  <button onClick={handleUpdateProfile} className="btn btn-small">Save Profile</button>
                ) : (
                  <button onClick={() => setIsEditingProfile(true)} className="btn btn-outline btn-small">Edit profile</button>
                )}
                <button onClick={handleLogout} className="btn btn-outline btn-small" style={{ color: '#f4212e', borderColor: '#f4212e' }}>Logout</button>
              </div>
              <div className="profile-avatar-large">
                <DefaultAvatar />
              </div>
    
              {isEditingProfile ? (
                <div style={{ marginTop: '10px' }}>
                  <input 
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="composer-input"
                    style={{ fontSize: '18px', fontWeight: 'bold', border: '1px solid var(--border-color)', padding: '8px', borderRadius: '4px', marginBottom: '10px', boxSizing: 'border-box' }}
                    placeholder="Your Name"
                  />
                  <textarea 
                    value={bioInput} 
                    onChange={(e) => setBioInput(e.target.value)}
                    className="composer-input" 
                    style={{ fontSize: '15px', border: '1px solid var(--border-color)', padding: '8px', borderRadius: '4px', boxSizing: 'border-box' }}
                    placeholder="Add a bio to your profile..."
                    rows="2"
                  />
                </div>
              ) : (
                <>
                  <h2 className="profile-name">{user?.name}</h2>
                  <p className="profile-handle">@{userHandle}</p>
                  <p className="profile-bio">{user?.bio || "This user hasn't added a bio yet."}</p>
                </>
              )}

              <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '15px', marginTop: '10px' }}>
                <span><strong>0</strong> Following</span>
                <span><strong>0</strong> Followers</span>
              </div>
            </div>
          </div>
        ) : (
          
          <div className="composer">
            <div className="avatar"><DefaultAvatar /></div>
            <form className="composer-form" onSubmit={handlePost}>
              <textarea 
                className="composer-input"
                value={newTweet} 
                onChange={e => setNewTweet(e.target.value)} 
                placeholder="What is happening?!" 
                rows="3" 
                maxLength={280}
              />
              <div className="composer-actions">
                <button type="submit" className="btn btn-small" disabled={!newTweet.trim()}>
                  Post
                </button>
              </div>
            </form>
          </div>
        )}
        <div className="feed">
          {displayTweets.map(tweet => (
            <article key={tweet._id} className="tweet">
              <div className="avatar"><DefaultAvatar /></div>
              <div className="tweet-content">
                <div className="tweet-header">
                  <span className="tweet-name">{tweet.user?.name || 'Unknown User'}</span>
                  <span className="tweet-handle">@{tweet.user?.email ? tweet.user.email.split('@')[0] : 'user'}</span>
                  <span style={{ color: 'var(--text-muted)', margin: '0 5px' }}>·</span>
                  <span className="tweet-handle">Just now</span>
                </div>
                
                {editingTweet === tweet._id ? (
                  <textarea 
                    className="composer-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    style={{ border: '1px solid var(--primary)', padding: '10px', borderRadius: '4px', fontSize: '15px', marginTop: '5px' }}
                  />
                ) : (
                  <p className="tweet-text">{tweet.text}</p>
                )}
                
                {user && tweet.user?._id === user._id && (
                  <div className="tweet-actions" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    {editingTweet === tweet._id ? (
                      <>
                        <button onClick={() => handleUpdateTweet(tweet._id)} className="btn btn-small">Save</button>
                        <button onClick={() => setEditingTweet(null)} className="btn btn-outline btn-small">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => { setEditingTweet(tweet._id); setEditText(tweet.text); }} className="btn btn-outline btn-small" style={{ padding: '4px 12px', fontSize: '12px' }}>Edit</button>
                        <button onClick={() => handleDelete(tweet._id)} className="btn btn-outline btn-small" style={{ color: '#f4212e', borderColor: '#f4212e', padding: '4px 12px', fontSize: '12px' }}>Delete</button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
          {displayTweets.length === 0 && (
             <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
               {view === 'home' ? 'No posts yet. Break the ice!' : 'You haven\'t posted anything yet.'}
             </div>
          )}
        </div>

      </main>
    </div>
  );
}