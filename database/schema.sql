CREATE DATABASE IF NOT EXISTS rental_property_db;

USE rental_property_db;

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'tester') NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Locations table
CREATE TABLE IF NOT EXISTS locations (
    location_id INT AUTO_INCREMENT PRIMARY KEY,
    locality VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10),
    UNIQUE KEY unique_location (locality, city, state, pincode)
);

-- 3. Property types table
CREATE TABLE IF NOT EXISTS property_types (
    type_id INT AUTO_INCREMENT PRIMARY KEY,
    type_name VARCHAR(100) NOT NULL UNIQUE
);

-- 4. Properties table
CREATE TABLE IF NOT EXISTS properties (
    property_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    monthly_rent DECIMAL(10,2) NOT NULL,
    bedrooms INT NOT NULL,
    bathrooms INT DEFAULT 1,
    area_sqft DECIMAL(10,2),
    location_id INT NOT NULL,
    type_id INT NOT NULL,
    created_by INT,
    status ENUM('draft', 'published', 'inactive') NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_monthly_rent CHECK (monthly_rent > 0),
    CONSTRAINT chk_bedrooms CHECK (bedrooms >= 0),
    CONSTRAINT fk_property_location FOREIGN KEY (location_id)
        REFERENCES locations(location_id),
    CONSTRAINT fk_property_type FOREIGN KEY (type_id)
        REFERENCES property_types(type_id),
    CONSTRAINT fk_property_creator FOREIGN KEY (created_by)
        REFERENCES users(user_id)
);

-- 5. Amenities table
CREATE TABLE IF NOT EXISTS amenities (
    amenity_id INT AUTO_INCREMENT PRIMARY KEY,
    amenity_name VARCHAR(100) NOT NULL UNIQUE
);

-- 6. Property-Amenities mapping table
CREATE TABLE IF NOT EXISTS property_amenities (
    property_id INT NOT NULL,
    amenity_id INT NOT NULL,
    PRIMARY KEY (property_id, amenity_id),
    FOREIGN KEY (property_id) REFERENCES properties(property_id)
        ON DELETE CASCADE,
    FOREIGN KEY (amenity_id) REFERENCES amenities(amenity_id)
        ON DELETE CASCADE
);

-- 7. Listing audit logs table
CREATE TABLE IF NOT EXISTS listing_audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    user_id INT NOT NULL,
    action ENUM('CREATE', 'UPDATE', 'DEACTIVATE') NOT NULL,
    action_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT,
    FOREIGN KEY (property_id) REFERENCES properties(property_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Verify database tables
SHOW TABLES;