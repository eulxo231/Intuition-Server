-- Intuitions table for storing daily intuitions and comments
CREATE TABLE intuitions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    userid VARCHAR(50) NOT NULL,
    intuition_date DATE NOT NULL,
    intuition_text TEXT,
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(serialno) ON DELETE CASCADE,
    UNIQUE KEY unique_user_date (user_id, intuition_date),
    INDEX idx_user_id (user_id),
    INDEX idx_userid (userid),
    INDEX idx_intuition_date (intuition_date)
);
