-- User table: serialno,userid, email, password, username, firstname, lastname, phone number, createdat, updatedat, lastloginip
CREATE TABLE users (
    serialno INT AUTO_INCREMENT PRIMARY KEY,
    userid VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    username VARCHAR(50) NOT NULL,
    firstname VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    lastloginip VARCHAR(45),
    
    INDEX idx_userid (userid),
    INDEX idx_email (email),
    INDEX idx_username (username)
);
