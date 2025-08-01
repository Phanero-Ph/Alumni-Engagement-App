-- Fix surveys table schema
ALTER TABLE surveys ALTER COLUMN questions TYPE TEXT;

-- Ensure survey_responses table exists with correct schema
CREATE TABLE IF NOT EXISTS survey_responses (
  id SERIAL PRIMARY KEY,
  survey_id INTEGER REFERENCES surveys(id) ON DELETE CASCADE,
  user_id INTEGER DEFAULT 1,
  answers TEXT NOT NULL,
  submitted_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_survey_responses_survey_id ON survey_responses(survey_id);
CREATE INDEX IF NOT EXISTS idx_survey_responses_user_id ON survey_responses(user_id); 