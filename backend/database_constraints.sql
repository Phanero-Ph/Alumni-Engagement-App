-- Database constraints for election voting system
-- This ensures data integrity at the database level

-- Add unique constraint to prevent duplicate votes per user per election
-- This is the primary safeguard to ensure one vote per user per election
ALTER TABLE election_votes 
ADD CONSTRAINT unique_vote_per_user_per_election 
UNIQUE (election_id, voter_id);

-- Add index for better performance on vote queries
CREATE INDEX IF NOT EXISTS idx_election_votes_election_voter 
ON election_votes (election_id, voter_id);

-- Add index for vote counting queries
CREATE INDEX IF NOT EXISTS idx_election_votes_election_candidate 
ON election_votes (election_id, candidate_id);

-- Add foreign key constraints if they don't exist
ALTER TABLE election_votes 
ADD CONSTRAINT fk_election_votes_election 
FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE;

ALTER TABLE election_votes 
ADD CONSTRAINT fk_election_votes_voter 
FOREIGN KEY (voter_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE election_votes 
ADD CONSTRAINT fk_election_votes_candidate 
FOREIGN KEY (candidate_id) REFERENCES election_candidates(id) ON DELETE CASCADE;

-- Add check constraint to ensure vote timestamps are valid
ALTER TABLE election_votes 
ADD CONSTRAINT check_vote_timestamp 
CHECK (created_at IS NOT NULL);

-- Add constraint to ensure election_candidates belong to the correct election
ALTER TABLE election_candidates 
ADD CONSTRAINT fk_election_candidates_election 
FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE;

ALTER TABLE election_candidates 
ADD CONSTRAINT fk_election_candidates_user 
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Add unique constraint to prevent same user being candidate multiple times in same election
ALTER TABLE election_candidates 
ADD CONSTRAINT unique_candidate_per_election 
UNIQUE (election_id, user_id); 