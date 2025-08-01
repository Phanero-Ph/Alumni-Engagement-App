-- Add payment_url column to events table
ALTER TABLE events ADD COLUMN IF NOT EXISTS payment_url TEXT;

-- Update existing events to have default values
UPDATE events SET payment_url = NULL WHERE payment_url IS NULL; 