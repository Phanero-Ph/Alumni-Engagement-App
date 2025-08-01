-- Add membership fields to user_profiles table
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS membership_payment_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS membership_expiry_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS membership_status VARCHAR(20) DEFAULT 'inactive' CHECK (membership_status IN ('active', 'inactive', 'expired'));

-- Create index for efficient membership queries
CREATE INDEX IF NOT EXISTS idx_user_profiles_membership_status ON user_profiles(membership_status);
CREATE INDEX IF NOT EXISTS idx_user_profiles_membership_expiry ON user_profiles(membership_expiry_date); 