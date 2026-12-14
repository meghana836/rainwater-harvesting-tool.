CREATE DATABASE IF NOT EXISTS rainwater_tool CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rainwater_tool;
CREATE TABLE IF NOT EXISTS estimates (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 location_name VARCHAR(180) NOT NULL,
 roof_area_m2 DECIMAL(12,2) NOT NULL,
 annual_rainfall_mm DECIMAL(10,2) NOT NULL,
 runoff_coefficient DECIMAL(4,2) NOT NULL,
 estimated_litres BIGINT UNSIGNED NOT NULL,
 rainfall_mode ENUM('automatic','manual') NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_created_at (created_at),
 INDEX idx_location (location_name)
);
