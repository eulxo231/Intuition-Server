from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import hashlib
import datetime
import re
import uuid
import secrets
import random

# Create Flask app
app = Flask(__name__)

# Enable CORS for all routes
CORS(app)

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'database': 'auth',
    'user': 'root'
}

def get_db_connection():
    """Get database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def validate_email(email):
    """Basic email validation"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def generate_session_token():
    """Generate a secure session token"""
    return secrets.token_urlsafe(32)

def create_session(user_id, userid, ip_address, user_agent):
    """Create a new session in the database"""
    try:
        connection = get_db_connection()
        if not connection:
            return None
        
        cursor = connection.cursor()
        
        # Generate session token
        session_token = generate_session_token()
        
        # Set expiration time (24 hours from now)
        expires_at = datetime.datetime.now() + datetime.timedelta(hours=24)
        
        # Insert session
        insert_query = """
        INSERT INTO sessions (session_id, user_id, userid, expires_at, ip_address, user_agent)
        VALUES (%s, %s, %s, %s, %s, %s)
        """
        cursor.execute(insert_query, (session_token, user_id, userid, expires_at, ip_address, user_agent))
        connection.commit()
        
        cursor.close()
        connection.close()
        
        return session_token
        
    except mysql.connector.Error as e:
        print(f"Error creating session: {e}")
        return None

def validate_session(session_token):
    """Validate session and return user data if valid"""
    try:
        connection = get_db_connection()
        if not connection:
            return None
        
        cursor = connection.cursor()
        
        # Check if session exists and is valid
        query = """
        SELECT s.user_id, s.userid, u.username, u.firstname, u.lastname, u.email, u.phone_number, u.serialno
        FROM sessions s
        JOIN users u ON s.user_id = u.serialno
        WHERE s.session_id = %s 
        AND s.expires_at > NOW() 
        AND s.is_active = TRUE
        """
        cursor.execute(query, (session_token,))
        result = cursor.fetchone()
        
        if result:
            # Update last accessed time
            update_query = "UPDATE sessions SET last_accessed = NOW() WHERE session_id = %s"
            cursor.execute(update_query, (session_token,))
            connection.commit()
            
            # Return user data
            user_data = {
                'serialno': result[7],
                'userid': result[1],
                'username': result[2],
                'firstname': result[3],
                'lastname': result[4],
                'email': result[5],
                'phone_number': result[6]
            }
            
            cursor.close()
            connection.close()
            return user_data
        
        cursor.close()
        connection.close()
        return None
        
    except mysql.connector.Error as e:
        print(f"Error validating session: {e}")
        return None

def invalidate_session(session_token):
    """Invalidate a session"""
    try:
        connection = get_db_connection()
        if not connection:
            return False
        
        cursor = connection.cursor()
        
        # Mark session as inactive
        update_query = "UPDATE sessions SET is_active = FALSE WHERE session_id = %s"
        cursor.execute(update_query, (session_token,))
        connection.commit()
        
        cursor.close()
        connection.close()
        return True
        
    except mysql.connector.Error as e:
        print(f"Error invalidating session: {e}")
        return False

def cleanup_expired_sessions():
    """Clean up expired sessions"""
    try:
        connection = get_db_connection()
        if not connection:
            return
        
        cursor = connection.cursor()
        
        # Delete expired sessions
        delete_query = "DELETE FROM sessions WHERE expires_at < NOW() OR is_active = FALSE"
        cursor.execute(delete_query)
        connection.commit()
        
        cursor.close()
        connection.close()
        
    except mysql.connector.Error as e:
        print(f"Error cleaning up sessions: {e}")

# Basic health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'success',
        'message': 'Server is running'
    }), 200

# User registration endpoint
@app.route('/register', methods=['POST'])
def register_user():
    try:
        # Get request data
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['userid', 'email', 'password', 'username', 'firstname', 'lastname']
        for field in required_fields:
            if not data or field not in data or not data[field].strip():
                return jsonify({
                    'status': 'error',
                    'message': f'Missing required field: {field}'
                }), 400
        
        # Extract and validate data
        userid = data['userid'].strip()
        email = data['email'].strip()
        password = data['password']
        username = data['username'].strip()
        firstname = data['firstname'].strip()
        lastname = data['lastname'].strip()
        phone_number = data.get('phone_number', '').strip()
        
        # Validate email format
        if not validate_email(email):
            return jsonify({
                'status': 'error',
                'message': 'Invalid email format'
            }), 400
        
        # Validate password length
        if len(password) < 6:
            return jsonify({
                'status': 'error',
                'message': 'Password must be at least 6 characters long'
            }), 400
        
        # Hash password
        hashed_password = hash_password(password)
        
        # Get client IP
        client_ip = request.remote_addr
        
        # Connect to database
        connection = get_db_connection()
        if not connection:
            return jsonify({
                'status': 'error',
                'message': 'Database connection failed'
            }), 500
        
        cursor = connection.cursor()
        
        # Check if userid already exists
        cursor.execute("SELECT userid FROM users WHERE userid = %s", (userid,))
        if cursor.fetchone():
            cursor.close()
            connection.close()
            return jsonify({
                'status': 'error',
                'message': 'User ID already exists'
            }), 409
        
        # Insert new user
        insert_query = """
        INSERT INTO users (userid, email, password, username, firstname, lastname, phone_number, lastloginip)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """
        user_data = (userid, email, hashed_password, username, firstname, lastname, phone_number, client_ip)
        
        cursor.execute(insert_query, user_data)
        connection.commit()
        
        # Get the created user's serial number
        user_serialno = cursor.lastrowid
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'status': 'success',
            'message': 'User registered successfully',
            'data': {
                'serialno': user_serialno,
                'userid': userid,
                'username': username
            }
        }), 201
        
    except mysql.connector.Error as e:
        return jsonify({
            'status': 'error',
            'message': f'Database error: {str(e)}'
        }), 500
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# User login endpoint
@app.route('/login', methods=['POST'])
def login_user():
    try:
        # Get request data
        data = request.get_json()
        
        # Validate required fields
        if not data or 'userid' not in data or 'password' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing userid or password'
            }), 400
        
        userid = data['userid'].strip()
        password = data['password']
        
        if not userid or not password:
            return jsonify({
                'status': 'error',
                'message': 'userid and password cannot be empty'
            }), 400
        
        # Hash the provided password
        hashed_password = hash_password(password)
        
        # Get client IP and user agent
        client_ip = request.remote_addr
        user_agent = request.headers.get('User-Agent', '')
        
        # Connect to database
        connection = get_db_connection()
        if not connection:
            return jsonify({
                'status': 'error',
                'message': 'Database connection failed'
            }), 500
        
        cursor = connection.cursor()
        
        # Check if user exists and password matches
        cursor.execute("""
            SELECT serialno, userid, username, firstname, lastname, email, phone_number 
            FROM users 
            WHERE userid = %s AND password = %s
        """, (userid, hashed_password))
        
        user = cursor.fetchone()
        
        if not user:
            cursor.close()
            connection.close()
            return jsonify({
                'status': 'error',
                'message': 'Invalid userid or password'
            }), 401
        
        # Update last login IP
        cursor.execute("""
            UPDATE users 
            SET lastloginip = %s, updatedat = CURRENT_TIMESTAMP 
            WHERE userid = %s
        """, (client_ip, userid))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        # Create session
        session_token = create_session(user[0], user[1], client_ip, user_agent)
        
        if not session_token:
            return jsonify({
                'status': 'error',
                'message': 'Failed to create session'
            }), 500
        
        # Clean up old sessions periodically
        cleanup_expired_sessions()
        
        # Return session token and user information
        return jsonify({
            'status': 'success',
            'message': 'Login successful',
            'session_token': session_token,
            'data': {
                'serialno': user[0],
                'userid': user[1],
                'username': user[2],
                'firstname': user[3],
                'lastname': user[4],
                'email': user[5],
                'phone_number': user[6]
            }
        }), 200
        
    except mysql.connector.Error as e:
        return jsonify({
            'status': 'error',
            'message': f'Database error: {str(e)}'
        }), 500
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# Session validation endpoint
@app.route('/validate-session', methods=['POST'])
def validate_session_endpoint():
    try:
        data = request.get_json()
        
        if not data or 'session_token' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing session token'
            }), 400
        
        session_token = data['session_token']
        user_data = validate_session(session_token)
        
        if user_data:
            return jsonify({
                'status': 'success',
                'message': 'Session valid',
                'data': user_data
            }), 200
        else:
            return jsonify({
                'status': 'error',
                'message': 'Invalid or expired session'
            }), 401
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# Logout endpoint
@app.route('/logout', methods=['POST'])
def logout_user():
    try:
        data = request.get_json()
        
        if not data or 'session_token' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing session token'
            }), 400
        
        session_token = data['session_token']
        success = invalidate_session(session_token)
        
        if success:
            return jsonify({
                'status': 'success',
                'message': 'Logged out successfully'
            }), 200
        else:
            return jsonify({
                'status': 'error',
                'message': 'Failed to logout'
            }), 500
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# Get intuition for a specific date
@app.route('/get-intuition', methods=['POST'])
def get_intuition():
    try:
        data = request.get_json()
        
        if not data or 'session_token' not in data or 'date' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing session token or date'
            }), 400
        
        # Validate session
        user_data = validate_session(data['session_token'])
        if not user_data:
            return jsonify({
                'status': 'error',
                'message': 'Invalid session'
            }), 401
        
        connection = get_db_connection()
        if not connection:
            return jsonify({
                'status': 'error',
                'message': 'Database connection failed'
            }), 500
        
        cursor = connection.cursor()
        
        # Get intuition for the specific date
        query = """
        SELECT intuition_text, comments, created_at, updated_at
        FROM intuitions 
        WHERE user_id = %s AND intuition_date = %s
        """
        cursor.execute(query, (user_data['serialno'], data['date']))
        result = cursor.fetchone()
        
        cursor.close()
        connection.close()
        
        if result:
            return jsonify({
                'status': 'success',
                'data': {
                    'intuition_text': result[0] or '',
                    'comments': result[1] or '',
                    'created_at': result[2].isoformat() if result[2] else None,
                    'updated_at': result[3].isoformat() if result[3] else None
                }
            }), 200
        else:
            return jsonify({
                'status': 'success',
                'data': {
                    'intuition_text': '',
                    'comments': '',
                    'created_at': None,
                    'updated_at': None
                }
            }), 200
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# Save or update intuition for a specific date
@app.route('/save-intuition', methods=['POST'])
def save_intuition():
    try:
        data = request.get_json()
        
        required_fields = ['session_token', 'date', 'intuition_text', 'comments']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'status': 'error',
                    'message': f'Missing field: {field}'
                }), 400
        
        # Validate session
        user_data = validate_session(data['session_token'])
        if not user_data:
            return jsonify({
                'status': 'error',
                'message': 'Invalid session'
            }), 401
        
        connection = get_db_connection()
        if not connection:
            return jsonify({
                'status': 'error',
                'message': 'Database connection failed'
            }), 500
        
        cursor = connection.cursor()
        
        # Check if intuition already exists for this date
        check_query = "SELECT id FROM intuitions WHERE user_id = %s AND intuition_date = %s"
        cursor.execute(check_query, (user_data['serialno'], data['date']))
        existing = cursor.fetchone()
        
        if existing:
            # Update existing intuition
            update_query = """
            UPDATE intuitions 
            SET intuition_text = %s, comments = %s, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = %s AND intuition_date = %s
            """
            cursor.execute(update_query, (
                data['intuition_text'], 
                data['comments'], 
                user_data['serialno'], 
                data['date']
            ))
        else:
            # Insert new intuition
            insert_query = """
            INSERT INTO intuitions (user_id, userid, intuition_date, intuition_text, comments)
            VALUES (%s, %s, %s, %s, %s)
            """
            cursor.execute(insert_query, (
                user_data['serialno'],
                user_data['userid'],
                data['date'],
                data['intuition_text'],
                data['comments']
            ))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({
            'status': 'success',
            'message': 'Intuition saved successfully'
        }), 200
        
    except mysql.connector.Error as e:
        return jsonify({
            'status': 'error',
            'message': f'Database error: {str(e)}'
        }), 500
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# Get all dates with intuitions for calendar view
@app.route('/get-intuition-dates', methods=['POST'])
def get_intuition_dates():
    try:
        data = request.get_json()
        
        if not data or 'session_token' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing session token'
            }), 400
        
        # Validate session
        user_data = validate_session(data['session_token'])
        if not user_data:
            return jsonify({
                'status': 'error',
                'message': 'Invalid session'
            }), 401
        
        connection = get_db_connection()
        if not connection:
            return jsonify({
                'status': 'error',
                'message': 'Database connection failed'
            }), 500
        
        cursor = connection.cursor()
        
        # Get all dates with intuitions for this user
        query = """
        SELECT intuition_date, 
               CASE WHEN intuition_text IS NOT NULL AND intuition_text != '' THEN 1 ELSE 0 END as has_intuition,
               CASE WHEN comments IS NOT NULL AND comments != '' THEN 1 ELSE 0 END as has_comments
        FROM intuitions 
        WHERE user_id = %s
        ORDER BY intuition_date DESC
        """
        cursor.execute(query, (user_data['serialno'],))
        results = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        dates_data = []
        for result in results:
            dates_data.append({
                'date': result[0].isoformat(),
                'has_intuition': bool(result[1]),
                'has_comments': bool(result[2])
            })
        
        return jsonify({
            'status': 'success',
            'data': dates_data
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

# AI Intuition generation templates
INTUITION_TEMPLATES = [
    "Today, the universe whispers that {theme}. Trust in the process of {action}, for it will lead you to {outcome}. Pay attention to {sign} as it may hold deeper meaning.",
    "Your inner wisdom reveals that {theme}. The path forward involves {action}, which will bring {outcome}. Be mindful of {sign} today.",
    "The cosmic energies suggest that {theme}. Embrace {action} with an open heart, as it promises {outcome}. Watch for {sign} as a confirmation.",
    "Your intuition speaks of {theme}. Now is the time for {action}, leading to {outcome}. The universe may send {sign} as guidance.",
    "Deep within, you know that {theme}. Allow yourself to {action}, trusting it will manifest {outcome}. Look for {sign} as validation.",
    "The spiritual realm indicates that {theme}. Your soul calls for {action}, which will create {outcome}. Notice {sign} as a sacred message.",
    "Your higher self communicates that {theme}. Step into {action} with confidence, knowing it brings {outcome}. {sign} will appear as confirmation.",
    "The divine flow shows that {theme}. Surrender to {action} and witness how it unfolds into {outcome}. {sign} will guide your way.",
]

THEMES = [
    "transformation is approaching",
    "new opportunities are emerging",
    "healing is taking place within you",
    "your creativity is awakening",
    "balance is being restored",
    "clarity is coming to your path",
    "abundance is flowing toward you",
    "your purpose is becoming clearer",
    "inner peace is growing stronger",
    "connections are deepening",
    "wisdom is being revealed",
    "courage is building within you",
    "love is expanding in your life",
    "growth is happening on all levels",
    "your intuition is strengthening"
]

ACTIONS = [
    "releasing what no longer serves you",
    "embracing new perspectives",
    "practicing self-compassion",
    "following your creative impulses",
    "nurturing important relationships",
    "taking time for reflection",
    "expressing your authentic self",
    "trusting your inner guidance",
    "opening your heart to possibilities",
    "honoring your boundaries",
    "cultivating gratitude",
    "stepping out of your comfort zone",
    "connecting with nature",
    "practicing mindfulness",
    "listening to your body's wisdom"
]

OUTCOMES = [
    "profound personal growth",
    "unexpected opportunities",
    "deeper self-understanding",
    "harmonious relationships",
    "increased vitality and joy",
    "clearer life direction",
    "enhanced spiritual connection",
    "greater inner peace",
    "expanded consciousness",
    "meaningful synchronicities",
    "renewed sense of purpose",
    "healing on multiple levels",
    "increased abundance",
    "stronger intuitive abilities",
    "authentic self-expression"
]

SIGNS = [
    "repeated number sequences",
    "meaningful conversations with strangers",
    "dreams with vivid symbolism",
    "unexpected encounters with animals",
    "finding objects in unusual places",
    "sudden insights during quiet moments",
    "books or articles appearing at perfect timing",
    "changes in your energy levels",
    "synchronistic events",
    "messages through music or art",
    "shifts in your sleep patterns",
    "unusual weather patterns",
    "technology behaving strangely",
    "flowers or plants catching your attention",
    "feelings of déjà vu"
]

def generate_intuition_text(date_str):
    """Generate AI intuition text based on date and random elements"""
    # Use date as seed for some consistency
    date_obj = datetime.datetime.strptime(date_str, '%Y-%m-%d')
    seed = date_obj.day + date_obj.month * 31 + date_obj.year
    random.seed(seed)
    
    # Select random elements
    template = random.choice(INTUITION_TEMPLATES)
    theme = random.choice(THEMES)
    action = random.choice(ACTIONS)
    outcome = random.choice(OUTCOMES)
    sign = random.choice(SIGNS)
    
    # Generate the intuition
    intuition = template.format(
        theme=theme,
        action=action,
        outcome=outcome,
        sign=sign
    )
    
    return intuition

# Generate intuition for a specific date
@app.route('/generate-intuition', methods=['POST'])
def generate_intuition():
    try:
        data = request.get_json()
        
        if not data or 'session_token' not in data or 'date' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing session token or date'
            }), 400
        
        # Validate session
        user_data = validate_session(data['session_token'])
        if not user_data:
            return jsonify({
                'status': 'error',
                'message': 'Invalid session'
            }), 401
        
        # Generate intuition text
        intuition_text = generate_intuition_text(data['date'])
        
        # Save to database
        connection = get_db_connection()
        if not connection:
            return jsonify({
                'status': 'error',
                'message': 'Database connection failed'
            }), 500
        
        cursor = connection.cursor()
        
        # Check if intuition already exists for this date
        check_query = "SELECT id, comments FROM intuitions WHERE user_id = %s AND intuition_date = %s"
        cursor.execute(check_query, (user_data['serialno'], data['date']))
        existing = cursor.fetchone()
        
        if existing:
            # Update existing intuition, keep existing comments
            update_query = """
            UPDATE intuitions 
            SET intuition_text = %s, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = %s AND intuition_date = %s
            """
            cursor.execute(update_query, (
                intuition_text,
                user_data['serialno'], 
                data['date']
            ))
            existing_comments = existing[1] or ''
        else:
            # Insert new intuition
            insert_query = """
            INSERT INTO intuitions (user_id, userid, intuition_date, intuition_text, comments)
            VALUES (%s, %s, %s, %s, %s)
            """
            cursor.execute(insert_query, (
                user_data['serialno'],
                user_data['userid'],
                data['date'],
                intuition_text,
                ''
            ))
            existing_comments = ''
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({
            'status': 'success',
            'message': 'Intuition generated successfully',
            'data': {
                'intuition_text': intuition_text,
                'comments': existing_comments
            }
        }), 200
        
    except mysql.connector.Error as e:
        return jsonify({
            'status': 'error',
            'message': f'Database error: {str(e)}'
        }), 500
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
