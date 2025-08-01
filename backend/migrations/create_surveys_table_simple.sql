-- Create surveys table (simplified version)
CREATE TABLE IF NOT EXISTS surveys (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    questions JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true
);

-- Create survey_responses table (simplified version)
CREATE TABLE IF NOT EXISTS survey_responses (
    id SERIAL PRIMARY KEY,
    survey_id INTEGER,
    user_id INTEGER DEFAULT 1,
    answers JSONB NOT NULL,
    submitted_at TIMESTAMP DEFAULT NOW()
); 