USE rental_property_db;

-- 1. Insert locations
INSERT INTO locations (locality, city, state, pincode)
VALUES
('Vidyanagar', 'Hubballi', 'Karnataka', '580031'),
('Keshwapur', 'Hubballi', 'Karnataka', '580023'),
('Unkal', 'Hubballi', 'Karnataka', '580031');

-- 2. Insert property types
INSERT INTO property_types (type_name)
VALUES
('Apartment'),
('Independent House'),
('PG / Room');

-- 3. Insert amenities
INSERT INTO amenities (amenity_name)
VALUES
('Parking'),
('WiFi'),
('Furnished'),
('Water Supply'),
('Security'),
('Balcony');

-- 4. Insert sample properties
INSERT INTO properties
(title, description, monthly_rent, bedrooms, bathrooms,
 area_sqft, location_id, type_id, status)
VALUES
('Modern 2BHK Apartment',
 'Modern apartment suitable for a small family.',
 12000, 2, 2, 1100, 1, 1, 'published'),

('Luxury Family House',
 'Spacious independent house suitable for families.',
 18000, 3, 2, 1500, 2, 2, 'published'),

('Comfortable 1BHK Flat',
 'Affordable and comfortable apartment for individuals.',
 8000, 1, 1, 650, 3, 1, 'published');

-- 5. Map amenities to properties
INSERT INTO property_amenities (property_id, amenity_id)
VALUES
(1, 1),
(1, 3),
(1, 6),
(2, 1),
(2, 3),
(2, 5),
(2, 6),
(3, 2),
(3, 4);