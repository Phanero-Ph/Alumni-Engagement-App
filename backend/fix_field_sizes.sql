-- Fix field sizes to handle longer data
-- This fixes the "value too long for type character varying(255)" error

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

-- Add comments for documentation
COMMENT ON COLUMN user_profiles.profile_picture IS 'Profile picture URL or base64 data URL (TEXT for long data)';
COMMENT ON COLUMN user_profiles.bio IS 'User bio/description (TEXT for longer content)';
COMMENT ON COLUMN user_profiles.contact_info IS 'Contact information JSON (TEXT for longer data)';
COMMENT ON COLUMN user_profiles.professional_info IS 'Professional information JSON (TEXT for longer data)';
COMMENT ON COLUMN user_profiles.skills IS 'Skills array JSON (TEXT for longer data)'; 