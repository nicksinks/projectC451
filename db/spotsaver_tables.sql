-- SpotSaver Database Tables with Email Notification Support
-- Run on MariaDB/MySQL to initialize or migrate SpotSaver tables

CREATE TABLE IF NOT EXISTS spots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    is_occupied BOOLEAN DEFAULT FALSE,
    occupied_by VARCHAR(100) DEFAULT NULL,
    occupied_at DATETIME DEFAULT NULL,
    email VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS queue (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) DEFAULT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Safe migration for existing MariaDB tables (MariaDB 10.0.2+)
ALTER TABLE spots ADD COLUMN IF NOT EXISTS email VARCHAR(255) DEFAULT NULL;
ALTER TABLE queue ADD COLUMN IF NOT EXISTS email VARCHAR(255) DEFAULT NULL;

-- Seed initial spots only when the table is empty
INSERT INTO spots (name, is_occupied)
SELECT 'Spot 1', FALSE WHERE NOT EXISTS (SELECT 1 FROM spots WHERE name = 'Spot 1');
INSERT INTO spots (name, is_occupied)
SELECT 'Spot 2', FALSE WHERE NOT EXISTS (SELECT 1 FROM spots WHERE name = 'Spot 2');

CREATE INDEX IF NOT EXISTS idx_is_occupied ON spots(is_occupied);
CREATE INDEX IF NOT EXISTS idx_joined_at ON queue(joined_at);
