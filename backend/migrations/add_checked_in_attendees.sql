-- Add checked_in_attendees column to events table
ALTER TABLE events ADD COLUMN IF NOT EXISTS checked_in_attendees JSONB DEFAULT '[]'; 