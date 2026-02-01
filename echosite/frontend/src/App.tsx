import { useState, useEffect } from 'react';
import './App.css';
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";
import { Chat } from "./types/types";
import { apiService, Chat as ApiChat } from "./services/api";

function App() {
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [currentUser, setCurrentUser] = useState<{ id: number; username: string } | null>(null);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatName, setNewChatName] = useState('');

  // Check authentication and load chats
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await apiService.getCurrentUser();
        if (user) {
          setCurrentUser(user);
          setIsAuthenticated(true);
          setShowLogin(false);
          await loadChats();
        } else {
          setIsAuthenticated(false);
          setShowLogin(true);
          setLoading(false);
        }
      } catch (err: any) {
        // Check if it's a connection error
        if (err.message && err.message.includes('Failed to fetch')) {
          setError('Cannot connect to server. Please make sure Django server is running on http://localhost:8000');
        } else {
          console.error('Auth check failed:', err);
        }
        setIsAuthenticated(false);
        setShowLogin(true);
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const loadChats = async () => {
    try {
      setLoading(true);
      setError(null);
      const apiChats = await apiService.getChats();
      
      // Ensure apiChats is an array
      if (!Array.isArray(apiChats)) {
        console.error('Expected array but got:', apiChats);
        setError('Invalid response from server');
        setChats([]);
        return;
      }
      
      // Convert API chats to frontend format
      const frontendChats: Chat[] = apiChats.map(apiChat => ({
        id: apiChat.id,
        type: apiChat.type,
        name: apiChat.name,
        profileUrl: apiChat.profile_url,
        members: apiChat.members_count,
        lastMessage: apiChat.last_message ? {
          id: apiChat.last_message.id,
          username: apiChat.last_message.username,
          content: apiChat.last_message.content,
          timestamp: apiChat.last_message.created_at || apiChat.last_message.timestamp || new Date().toISOString(),
          seen: apiChat.last_message.seen,
          delivered: apiChat.last_message.delivered,
          isSelf: false, // Will be determined properly
        } : undefined,
        lastSeen: apiChat.last_seen,
      }));
      
      setChats(frontendChats);
    } catch (err) {
      console.error('Error loading chats:', err);
      setError('Failed to load chats');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const response = await apiService.login(loginData.username, loginData.password);
      if (response.user) {
        setCurrentUser(response.user);
      }
      setIsAuthenticated(true);
      setShowLogin(false);
      await loadChats();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    }
  };

  const handleLogout = async () => {
    try {
      await apiService.logout();
      setIsAuthenticated(false);
      setShowLogin(true);
      setCurrentUser(null);
      setChats([]);
      setSelectedChat(null);
    } catch (err: any) {
      console.error('Logout error:', err);
      // Force logout even if API call fails
      setIsAuthenticated(false);
      setShowLogin(true);
      setCurrentUser(null);
      setChats([]);
      setSelectedChat(null);
    }
  };

  const handleCreateGroupChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatName.trim()) return;
    
    try {
      setError(null);
      const newChat = await apiService.createChat('group', newChatName.trim());
      
      // Convert to frontend format
      const frontendChat: Chat = {
        id: newChat.id,
        type: newChat.type,
        name: newChat.name,
        profileUrl: newChat.profile_url,
        members: newChat.members_count,
        lastMessage: undefined,
        lastSeen: undefined,
      };
      
      setChats([frontendChat, ...chats]);
      setSelectedChat(frontendChat);
      setShowNewChatModal(false);
      setNewChatName('');
    } catch (err: any) {
      setError(err.message || 'Failed to create chat');
    }
  };

  const filteredChats = chats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (showLogin) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h2>Login</h2>
          {error && <div className="error-message">{error}</div>}
          {error && error.includes('Cannot connect to server') && (
            <div className="server-warning">
              <p><strong>Server is not running!</strong></p>
              <p>Please run Django server in a terminal:</p>
              <code>cd echosite && python manage.py runserver</code>
            </div>
          )}
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Username"
              value={loginData.username}
              onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              required
            />
            <button type="submit">Login</button>
          </form>
          <p className="login-hint">Test users: bob/bob123, alice/alice123, charlie/charlie123</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}
      <div className="app-sidebar">
        <div className="sidebar-header">
          <div className="search-container">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="search-clear"
                onClick={() => setSearchQuery("")}
                title="Clear"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}
          </div>
          <div className="sidebar-actions">
            <button
              className="new-chat-button"
              onClick={() => setShowNewChatModal(true)}
              title="New Group Chat"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            {currentUser && (
              <div className="user-menu">
                <span className="username">{currentUser.username}</span>
                <button
                  className="logout-button"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
        <ChatList 
          chats={filteredChats} 
          onSelect={setSelectedChat}
          selectedChatId={selectedChat?.id}
        />
      </div>
      <div className="app-main">
        {selectedChat ? (
          <ChatWindow chat={selectedChat} />
        ) : (
          <div className="empty-chat">
            <div className="empty-chat-icon">💬</div>
            <p>Select a chat to start messaging</p>
          </div>
        )}
      </div>
      
      {showNewChatModal && (
        <div className="modal-overlay" onClick={() => setShowNewChatModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Group Chat</h3>
            <form onSubmit={handleCreateGroupChat}>
              <input
                type="text"
                placeholder="Group name"
                value={newChatName}
                onChange={(e) => setNewChatName(e.target.value)}
                autoFocus
                required
              />
              <div className="modal-actions">
                <button type="button" onClick={() => setShowNewChatModal(false)}>
                  Cancel
                </button>
                <button type="submit">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
