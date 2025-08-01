-- Migration: Add missing profile fields to user_profiles table
-- This migration adds all the fields that the EditProfileDialog form expects

ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS middle_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS unique_id_number VARCHAR(100),
ADD COLUMN IF NOT EXISTS chapter VARCHAR(100),
ADD COLUMN IF NOT EXISTS gender VARCHAR(50),
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS affiliation VARCHAR(200),
ADD COLUMN IF NOT EXISTS alumni_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS degree VARCHAR(200),
ADD COLUMN IF NOT EXISTS profile_visibility VARCHAR(50) DEFAULT 'public';

-- Add comments for documentation
COMMENT ON COLUMN user_profiles.middle_name IS 'User middle name';
COMMENT ON COLUMN user_profiles.unique_id_number IS 'Staff ID, National ID, or other unique identifier';
COMMENT ON COLUMN user_profiles.chapter IS 'Alumni chapter association';
COMMENT ON COLUMN user_profiles.gender IS 'User gender (Male, Female, Other, Prefer not to say)';
COMMENT ON COLUMN user_profiles.date_of_birth IS 'User date of birth';
COMMENT ON COLUMN user_profiles.affiliation IS 'Professional or organizational affiliation';
COMMENT ON COLUMN user_profiles.alumni_id IS 'Alumni association ID';
COMMENT ON COLUMN user_profiles.degree IS 'Academic degree (e.g., B.Sc. Computer Science)';
COMMENT ON COLUMN user_profiles.profile_visibility IS 'Profile visibility setting (public, members_only, private)';

-- Update existing records to have default values
UPDATE user_profiles 
SET profile_visibility = 'public' 
WHERE profile_visibility IS NULL; 