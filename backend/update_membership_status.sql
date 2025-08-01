-- Update existing users to have active membership status
UPDATE user_profiles 
SET membership_status = 'active' 
WHERE membership_status IS NULL OR membership_status = 'inactive';
 
-- Verify the update
SELECT u.id, u.email, u.first_name, u.last_name, up.membership_status
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
ORDER BY u.created_at DESC; 