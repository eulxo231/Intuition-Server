import React, { useState, useEffect } from 'react';
import './App.css';

interface UserData {
  userid: string;
  email: string;
  password: string;
  username: string;
  firstname: string;
  lastname: string;
  phone_number: string;
}

interface LoginData {
  userid: string;
  password: string;
}

interface User {
  serialno: number;
  userid: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  phone_number: string;
}

// Session storage utilities
const SESSION_TOKEN_KEY = 'auth_session_token';

const saveSessionToken = (token: string) => {
  try {
    sessionStorage.setItem(SESSION_TOKEN_KEY, token);
  } catch (error) {
    console.error('Failed to save session token:', error);
  }
};

const getSessionToken = (): string | null => {
  try {
    return sessionStorage.getItem(SESSION_TOKEN_KEY);
  } catch (error) {
    console.error('Failed to retrieve session token:', error);
    return null;
  }
};

const clearSessionToken = () => {
  try {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
  } catch (error) {
    console.error('Failed to clear session token:', error);
  }
};

// Login Form Component
const LoginForm: React.FC<{
  loginData: LoginData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSwitchToSignup: () => void;
  isLoading: boolean;
  message: string;
  messageType: 'success' | 'error' | '';
}> = ({ loginData, onInputChange, onSubmit, onSwitchToSignup, isLoading, message, messageType }) => (
  <div className="container">
    <h1>Login</h1>
    
    {message && (
      <div className={`message ${messageType}`}>
        {message}
      </div>
    )}

    <form onSubmit={onSubmit} className="login-form">
      <div className="form-group">
        <label htmlFor="login-userid">User ID</label>
        <input
          type="text"
          id="login-userid"
          name="userid"
          value={loginData.userid}
          onChange={onInputChange}
          required
          placeholder="Enter your user ID"
        />
      </div>

      <div className="form-group">
        <label htmlFor="login-password">Password</label>
        <input
          type="password"
          id="login-password"
          name="password"
          value={loginData.password}
          onChange={onInputChange}
          required
          placeholder="Enter your password"
        />
      </div>

      <button 
        type="submit" 
        className="submit-btn"
        disabled={isLoading}
      >
        {isLoading ? 'Logging in...' : 'Login'}
      </button>
    </form>

    <div className="auth-switch">
      <p>Don't have an account? 
        <button 
          type="button" 
          className="link-btn" 
          onClick={onSwitchToSignup}
        >
          Sign up here
        </button>
      </p>
    </div>
  </div>
);

// Signup Form Component
const SignupForm: React.FC<{
  formData: UserData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSwitchToLogin: () => void;
  isLoading: boolean;
  message: string;
  messageType: 'success' | 'error' | '';
}> = ({ formData, onInputChange, onSubmit, onSwitchToLogin, isLoading, message, messageType }) => (
  <div className="container">
    <h1>Sign Up</h1>
    
    {message && (
      <div className={`message ${messageType}`}>
        {message}
      </div>
    )}

    <form onSubmit={onSubmit} className="signup-form">
      <div className="form-group">
        <label htmlFor="userid">User ID *</label>
        <input
          type="text"
          id="userid"
          name="userid"
          value={formData.userid}
          onChange={onInputChange}
          required
          placeholder="Enter unique user ID"
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email *</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={onInputChange}
          required
          placeholder="Enter your email"
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password *</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={onInputChange}
          required
          minLength={6}
          placeholder="Enter password (min 6 characters)"
        />
      </div>

      <div className="form-group">
        <label htmlFor="username">Username *</label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={onInputChange}
          required
          placeholder="Enter display username"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="firstname">First Name *</label>
          <input
            type="text"
            id="firstname"
            name="firstname"
            value={formData.firstname}
            onChange={onInputChange}
            required
            placeholder="First name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="lastname">Last Name *</label>
          <input
            type="text"
            id="lastname"
            name="lastname"
            value={formData.lastname}
            onChange={onInputChange}
            required
            placeholder="Last name"
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="phone_number">Phone Number</label>
        <input
          type="tel"
          id="phone_number"
          name="phone_number"
          value={formData.phone_number}
          onChange={onInputChange}
          placeholder="010-1234-5678"
        />
      </div>

      <button 
        type="submit" 
        className="submit-btn"
        disabled={isLoading}
      >
        {isLoading ? 'Registering...' : 'Sign Up'}
      </button>
    </form>

    <div className="auth-switch">
      <p>Already have an account? 
        <button 
          type="button" 
          className="link-btn" 
          onClick={onSwitchToLogin}
        >
          Login here
        </button>
      </p>
    </div>
  </div>
);

// Intuition Modal Component
const IntuitionModal: React.FC<{
  isOpen: boolean;
  date: string;
  intuitionData: {
    intuition_text: string;
    comments: string;
  };
  onClose: () => void;
  onGenerate: () => void;
  onSaveComments: (comments: string) => void;
  isLoading: boolean;
}> = ({ isOpen, date, intuitionData, onClose, onGenerate, onSaveComments, isLoading }) => {
  const [comments, setComments] = useState(intuitionData.comments);

  useEffect(() => {
    setComments(intuitionData.comments);
  }, [intuitionData]);

  const handleSaveComments = () => {
    onSaveComments(comments);
  };

  if (!isOpen) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content intuition-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🔮 Intuition for {formatDate(date)}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="form-group">
            <label>✨ Generated Intuition</label>
            <div className="intuition-display">
              {intuitionData.intuition_text ? (
                <div className="generated-intuition">
                  {intuitionData.intuition_text}
                </div>
              ) : (
                <div className="no-intuition">
                  <p>No intuition generated for this date yet.</p>
                  <button 
                    type="button" 
                    className="generate-btn"
                    onClick={onGenerate}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Generating...' : '🌟 Generate Intuition'}
                  </button>
                </div>
              )}
            </div>
            {intuitionData.intuition_text && (
              <button 
                type="button" 
                className="regenerate-btn"
                onClick={onGenerate}
                disabled={isLoading}
              >
                {isLoading ? 'Generating...' : '🔄 Generate New Intuition'}
              </button>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="comments">💭 Your Reflections</label>
            <textarea
              id="comments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add your personal reflections, thoughts, or notes about this intuition..."
              rows={4}
              className="comments-textarea"
            />
          </div>
        </div>

        <div className="modal-footer">
          <button 
            type="button" 
            className="cancel-btn" 
            onClick={onClose}
            disabled={isLoading}
          >
            Close
          </button>
          <button 
            type="button" 
            className="save-btn" 
            onClick={handleSaveComments}
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : 'Save Reflections'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Intuition Dashboard Component
const IntuitionDashboard: React.FC<{
  user: User;
  onLogout: () => void;
}> = ({ user, onLogout }) => {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [intuitionData, setIntuitionData] = useState({
    intuition_text: '',
    comments: ''
  });
  const [intuitionDates, setIntuitionDates] = useState<Array<{
    date: string;
    has_intuition: boolean;
    has_comments: boolean;
  }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  // Load intuition dates on component mount
  useEffect(() => {
    loadIntuitionDates();
  }, []);

  const loadIntuitionDates = async () => {
    const sessionToken = getSessionToken();
    if (!sessionToken) return;

    try {
      const response = await fetch('http://localhost:5000/get-intuition-dates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_token: sessionToken })
      });

      const result = await response.json();
      if (response.ok) {
        setIntuitionDates(result.data);
      }
    } catch (error) {
      console.error('Error loading intuition dates:', error);
    }
  };

  const handleDateClick = async (date: string) => {
    setSelectedDate(date);
    setIsLoading(true);
    
    const sessionToken = getSessionToken();
    if (!sessionToken) return;

    try {
      const response = await fetch('http://localhost:5000/get-intuition', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          session_token: sessionToken,
          date: date
        })
      });

      const result = await response.json();
      if (response.ok) {
        setIntuitionData(result.data);
        setIsModalOpen(true);
      } else {
        setMessage(result.message || 'Failed to load intuition');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error occurred');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateIntuition = async () => {
    setIsLoading(true);
    const sessionToken = getSessionToken();
    if (!sessionToken) return;

    try {
      const response = await fetch('http://localhost:5000/generate-intuition', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_token: sessionToken,
          date: selectedDate
        })
      });

      const result = await response.json();
      if (response.ok) {
        setIntuitionData(prev => ({
          ...prev,
          intuition_text: result.data.intuition_text
        }));
        setMessage('Intuition generated successfully!');
        setMessageType('success');
        loadIntuitionDates(); // Refresh the dates
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Failed to generate intuition');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error occurred');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveComments = async (comments: string) => {
    setIsLoading(true);
    const sessionToken = getSessionToken();
    if (!sessionToken) return;

    try {
      const response = await fetch('http://localhost:5000/save-intuition', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_token: sessionToken,
          date: selectedDate,
          intuition_text: intuitionData.intuition_text,
          comments: comments
        })
      });

      const result = await response.json();
      if (response.ok) {
        setMessage('Reflections saved successfully!');
        setMessageType('success');
        setIsModalOpen(false);
        loadIntuitionDates(); // Refresh the dates
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(result.message || 'Failed to save reflections');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error occurred');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const [currentMonth, setCurrentMonth] = useState(new Date());

  const generateCalendarDates = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // Get first day of the month and its day of week
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay()); // Start from Sunday
    
    const dates = [];
    const today = new Date();
    
    // Generate 42 days (6 weeks) for complete calendar grid
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      // Only include dates up to today
      if (date <= today) {
        dates.push({
          date: date.toISOString().split('T')[0],
          day: date.getDate(),
          isCurrentMonth: date.getMonth() === month,
          isToday: date.toDateString() === today.toDateString()
        });
      }
    }
    
    return dates;
  };

  const getDateStatus = (date: string) => {
    const dateData = intuitionDates.find(d => d.date === date);
    if (!dateData) return 'empty';
    if (dateData.has_intuition && dateData.has_comments) return 'complete';
    if (dateData.has_intuition || dateData.has_comments) return 'partial';
    return 'empty';
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(currentMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(currentMonth.getMonth() + 1);
    }
    
    // Don't allow navigation to future months
    const today = new Date();
    if (newMonth <= today) {
      setCurrentMonth(newMonth);
    }
  };

  const formatMonthYear = () => {
    return currentMonth.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  return (
    <div className="container intuition-dashboard">
      <div className="dashboard-header">
        <h1>🔮 Today's Intuition - {user.username}</h1>
        <button 
          type="button" 
          className="logout-btn" 
          onClick={onLogout}
        >
          Logout
        </button>
      </div>

      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}

      <div className="intuition-content">
        <p className="intuition-description">
          Click on any date to view or generate your daily intuition. 
          AI-powered insights tailored to your spiritual journey.
        </p>

        <div className="calendar-container">
          <div className="calendar-header">
            <button 
              className="nav-btn" 
              onClick={() => navigateMonth('prev')}
              disabled={isLoading}
            >
              ‹
            </button>
            <h3 className="month-year">{formatMonthYear()}</h3>
            <button 
              className="nav-btn" 
              onClick={() => navigateMonth('next')}
              disabled={isLoading}
            >
              ›
            </button>
          </div>

          <div className="calendar-weekdays">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="weekday">{day}</div>
            ))}
          </div>

          <div className="calendar-grid">
            {generateCalendarDates().map((dateObj) => (
              <div
                key={dateObj.date}
                className={`calendar-date ${getDateStatus(dateObj.date)} ${
                  !dateObj.isCurrentMonth ? 'other-month' : ''
                } ${dateObj.isToday ? 'today' : ''}`}
                onClick={() => handleDateClick(dateObj.date)}
              >
                <div className="date-number">{dateObj.day}</div>
                <div className="date-status">
                  {getDateStatus(dateObj.date) === 'complete' && '✨'}
                  {getDateStatus(dateObj.date) === 'partial' && '📝'}
                  {getDateStatus(dateObj.date) === 'empty' && '○'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="legend">
          <div className="legend-item">
            <span className="legend-icon complete">✨</span>
            <span>Complete (Generated + Reflections)</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon partial">📝</span>
            <span>Partial Entry</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon empty">○</span>
            <span>No Entry</span>
          </div>
        </div>
      </div>

      <IntuitionModal
        isOpen={isModalOpen}
        date={selectedDate}
        intuitionData={intuitionData}
        onClose={() => setIsModalOpen(false)}
        onGenerate={handleGenerateIntuition}
        onSaveComments={handleSaveComments}
        isLoading={isLoading}
      />
    </div>
  );
};

function App() {
  const [currentView, setCurrentView] = useState<'login' | 'signup' | 'dashboard'>('login');
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const [formData, setFormData] = useState<UserData>({
    userid: '',
    email: '',
    password: '',
    username: '',
    firstname: '',
    lastname: '',
    phone_number: ''
  });
  
  const [loginData, setLoginData] = useState<LoginData>({
    userid: '',
    password: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  // Validate session on app load
  useEffect(() => {
    const validateSession = async () => {
      const sessionToken = getSessionToken();
      
      if (sessionToken) {
        try {
          const response = await fetch('http://localhost:5000/validate-session', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ session_token: sessionToken })
          });

          const result = await response.json();

          if (response.ok) {
            setUser(result.data);
            setCurrentView('dashboard');
          } else {
            // Invalid session, clear token
            clearSessionToken();
          }
        } catch (error) {
          console.error('Session validation error:', error);
          clearSessionToken();
        }
      }
      
      setIsInitializing(false);
    };

    validateSession();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLoginInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(`Registration successful! Welcome, ${result.data.username}!`);
        setMessageType('success');
        // Reset form
        setFormData({
          userid: '',
          email: '',
          password: '',
          username: '',
          firstname: '',
          lastname: '',
          phone_number: ''
        });
        // Switch to login view after successful registration
        setTimeout(() => {
          setCurrentView('login');
          setMessage('');
        }, 2000);
      } else {
        setMessage(result.message || 'Registration failed');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error. Please check if the server is running.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData)
      });

      const result = await response.json();

      if (response.ok) {
        // Save session token
        saveSessionToken(result.session_token);
        setUser(result.data);
        setCurrentView('dashboard');
        setMessage('');
        // Reset login form
        setLoginData({
          userid: '',
          password: ''
        });
      } else {
        setMessage(result.message || 'Login failed');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('Network error. Please check if the server is running.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    const sessionToken = getSessionToken();
    
    if (sessionToken) {
      try {
        // Call logout endpoint to invalidate session in database
        await fetch('http://localhost:5000/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ session_token: sessionToken })
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    
    // Clear session token and reset state
    clearSessionToken();
    setUser(null);
    setCurrentView('login');
    setMessage('');
    setLoginData({
      userid: '',
      password: ''
    });
  };

  const handleSwitchToSignup = () => {
    setCurrentView('signup');
    setMessage('');
  };

  const handleSwitchToLogin = () => {
    setCurrentView('login');
    setMessage('');
  };

  // Show loading screen while validating session
  if (isInitializing) {
    return (
      <div className="App">
        <div className="container">
          <div className="loading-screen">
            <h2>Loading...</h2>
            <p>Validating your session...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      {currentView === 'login' && (
        <LoginForm
          loginData={loginData}
          onInputChange={handleLoginInputChange}
          onSubmit={handleLogin}
          onSwitchToSignup={handleSwitchToSignup}
          isLoading={isLoading}
          message={message}
          messageType={messageType}
        />
      )}
      {currentView === 'signup' && (
        <SignupForm
          formData={formData}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
          onSwitchToLogin={handleSwitchToLogin}
          isLoading={isLoading}
          message={message}
          messageType={messageType}
        />
      )}
      {currentView === 'dashboard' && user && (
        <IntuitionDashboard
          user={user}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
