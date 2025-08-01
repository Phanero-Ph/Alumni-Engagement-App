-- Check current database schema
-- Run this to see the current field types

-- Check user_profiles table structure
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
ORDER BY ordinal_position;

-- Check if the table exists and has the expected columns
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'user_profiles' 
AND column_name IN ('profile_picture', 'bio', 'contact_info', 'professional_info', 'skills'); 

-- Increase profile_picture field size to handle base64 data URLs
ALTER TABLE user_profiles 
ALTER COLUMN profile_picture TYPE TEXT;

-- Increase bio field size for longer descriptions
ALTER TABLE user_profiles 
ALTER COLUMN bio TYPE TEXT;

-- Increase contact_info and professional_info to handle longer JSON data
ALTER TABLE user_profiles 
ALTER COLUMN contact_info TYPE TEXT;

ALTER TABLE user_profiles 
ALTER COLUMN professional_info TYPE TEXT;

-- Increase skills field to handle longer skill lists
ALTER TABLE user_profiles 
ALTER COLUMN skills TYPE TEXT; 