# 🔮 Today's Intuition - AI-Powered Spiritual Insights

A full-stack web application that provides users with AI-generated daily intuitions and personal reflection capabilities through an elegant calendar interface.

## ✨ Features

### 🤖 AI-Generated Intuitions
- **Smart Content Generation** - AI creates personalized spiritual insights using template-based system
- **Consistent Daily Messages** - Same date always generates the same intuition (date-seeded)
- **Spiritual Themes** - Covers transformation, healing, growth, abundance, and inner wisdom
- **Meaningful Guidance** - Combines themes, actions, outcomes, and signs for comprehensive insights

### 📅 Calendar Interface
- **Monthly Calendar View** - Traditional calendar layout with proper navigation
- **Visual Status Indicators** - Color-coded dates showing entry completeness
- **Past Date Access** - Browse previous months (no future date access)
- **Today Highlighting** - Special styling for current date
- **Responsive Design** - Works seamlessly on desktop and mobile

### 🔐 Secure Authentication
- **Database-Based Sessions** - Server-side session management with MySQL
- **User Registration** - Complete signup system with validation
- **Session Persistence** - Stay logged in across browser refreshes
- **Secure Logout** - Proper session invalidation

### 💭 Personal Reflections
- **User Comments** - Add personal thoughts about generated intuitions
- **Reflection History** - View past insights and personal growth
- **Private Data** - Each user sees only their own content

## 🏗️ Architecture

### Backend (Flask)
- **Python Flask** - RESTful API server
- **MySQL Database** - User data, sessions, and intuitions storage
- **Session Management** - Secure token-based authentication
- **AI Generation** - Template-based intuition creation system

### Frontend (React + TypeScript)
- **React 18** - Modern component-based UI
- **TypeScript** - Type-safe development
- **Responsive Design** - Mobile-first CSS approach
- **Modern UI/UX** - Clean, intuitive interface

### Database Schema
- **Users Table** - User accounts and profiles
- **Sessions Table** - Active user sessions
- **Intuitions Table** - Generated content and user reflections

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0+

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Database Setup
```sql
-- Create database
SOURCE db/initdb.sql

-- Create tables
SOURCE db/createusertable.sql
SOURCE db/createsessiontable.sql
SOURCE db/createintuitiontable.sql

-- Optional: Add sample data
SOURCE db/insertintuitiontable.sql
```

## 📊 API Endpoints

### Authentication
- `POST /register` - User registration
- `POST /login` - User login with session creation
- `POST /logout` - Session invalidation
- `POST /validate-session` - Session verification

### Intuitions
- `POST /generate-intuition` - AI intuition generation
- `POST /get-intuition` - Retrieve intuition for specific date
- `POST /save-intuition` - Save user reflections
- `POST /get-intuition-dates` - Get calendar data

### Health
- `GET /health` - Server health check

## 🎨 User Interface

### Calendar View
- **Monthly Navigation** - Browse past months with arrow controls
- **Status Indicators**:
  - ✨ Complete (Generated + Reflections)
  - 📝 Partial Entry
  - ○ No Entry

### Intuition Modal
- **Generated Content** - AI-created spiritual insights in elegant quote format
- **Generation Controls** - Create or regenerate intuitions
- **Reflection Area** - Personal comments and thoughts
- **Responsive Design** - Optimized for all screen sizes

## 🔮 AI Generation System

### Template Structure
```
"Today, the universe whispers that {theme}. 
Trust in the process of {action}, for it will lead you to {outcome}. 
Pay attention to {sign} as it may hold deeper meaning."
```

### Content Categories
- **15 Themes** - Transformation, healing, growth, etc.
- **15 Actions** - Self-compassion, creative expression, etc.
- **15 Outcomes** - Inner peace, personal growth, etc.
- **15 Signs** - Synchronicities, dreams, number sequences, etc.

## 🛡️ Security Features

- **Password Hashing** - SHA-256 encryption
- **Session Tokens** - Cryptographically secure tokens
- **SQL Injection Protection** - Parameterized queries
- **Input Validation** - Server-side data validation
- **CORS Handling** - Proper cross-origin configuration

## 📱 Mobile Support

- **Responsive Calendar** - Adapts to mobile screens
- **Touch-Friendly** - Large tap targets for dates
- **Mobile Modal** - Full-screen experience on phones
- **Optimized Performance** - Fast loading on mobile networks

## 🎯 Use Cases

- **Daily Spiritual Practice** - Regular intuitive guidance
- **Personal Growth Tracking** - Reflection and insight history
- **Mindfulness Tool** - Encouraging present-moment awareness
- **Journaling Companion** - Structured reflection prompts

## 🔧 Configuration

### Database Configuration
Update `backend/app.py`:
```python
DB_CONFIG = {
    'host': 'localhost',
    'database': 'auth',
    'user': 'root'
    # Add password if needed
}
```

### Frontend Configuration
API endpoint in `frontend/src/App.tsx`:
```typescript
const API_BASE_URL = 'http://localhost:5000';
```

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For questions or support, please open an issue on GitHub.

---

*Built with ❤️ for spiritual growth and personal reflection*
