-- Add approval status fields to community posts and comments
-- This will allow admin to moderate content before it's visible to users

-- Add approval status to community_posts table
ALTER TABLE community_posts 
ADD COLUMN is_approved BOOLEAN DEFAULT FALSE,
ADD COLUMN approved_at TIMESTAMP,
ADD COLUMN approved_by INTEGER REFERENCES users(id),
ADD COLUMN rejection_reason TEXT;

-- Add approval status to community_comments table  
ALTER TABLE community_comments
ADD COLUMN is_approved BOOLEAN DEFAULT FALSE,
ADD COLUMN approved_at TIMESTAMP,
ADD COLUMN approved_by INTEGER REFERENCES users(id),
ADD COLUMN rejection_reason TEXT;

-- Create indexes for better performance on approval queries
CREATE INDEX idx_community_posts_approval ON community_posts(is_approved, created_at);
CREATE INDEX idx_community_comments_approval ON community_comments(is_approved, created_at);

-- Update existing posts and comments to be approved (for existing data)
UPDATE community_posts SET is_approved = TRUE, approved_at = created_at WHERE is_approved IS NULL;
UPDATE community_comments SET is_approved = TRUE, approved_at = created_at WHERE is_approved IS NULL; 