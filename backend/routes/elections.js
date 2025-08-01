const express = require('express');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all elections
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM elections';
    const params = [];

    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const elections = await db.query(query, params);
    res.json({ elections: elections.rows });
  } catch (error) {
    console.error('Get elections error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get election by ID with candidates and votes
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const election = await db.query('SELECT * FROM elections WHERE id = $1', [id]);
    if (election.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    // Get candidates
    const candidates = await db.query(`
      SELECT ec.*, u.first_name, u.last_name, u.email
      FROM election_candidates ec
      JOIN users u ON ec.user_id = u.id
      WHERE ec.election_id = $1
    `, [id]);

    // Get vote count for each candidate
    const voteCounts = await db.query(`
      SELECT candidate_id, COUNT(*) as vote_count
      FROM election_votes
      WHERE election_id = $1
      GROUP BY candidate_id
    `, [id]);

    res.json({ 
      election: election.rows[0],
      candidates: candidates.rows,
      voteCounts: voteCounts.rows
    });
  } catch (error) {
    console.error('Get election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create election (admin only)
router.post('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { title, description, start_date, end_date } = req.body;
    
    const newElection = await db.query(`
      INSERT INTO elections (title, description, start_date, end_date)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [title, description, start_date, end_date]);

    res.status(201).json({ 
      message: 'Election created successfully',
      election: newElection.rows[0]
    });
  } catch (error) {
    console.error('Create election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update election (admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, start_date, end_date, status } = req.body;

    const result = await db.query(`
      UPDATE elections 
      SET title = $1, description = $2, start_date = $3, end_date = $4, status = $5, updated_at = NOW()
      WHERE id = $6
      RETURNING *
    `, [title, description, start_date, end_date, status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    res.json({ 
      message: 'Election updated successfully',
      election: result.rows[0]
    });
  } catch (error) {
    console.error('Update election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete election (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM elections WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    res.json({ message: 'Election deleted successfully' });
  } catch (error) {
    console.error('Delete election error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add candidate to election
router.post('/:id/candidates', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, position, manifesto } = req.body;

    // Check if election exists
    const election = await db.query('SELECT * FROM elections WHERE id = $1', [id]);
    if (election.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    // Check if user exists
    const user = await db.query('SELECT * FROM users WHERE id = $1', [user_id]);
    if (user.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already a candidate
    const existingCandidate = await db.query(
      'SELECT * FROM election_candidates WHERE election_id = $1 AND user_id = $2',
      [id, user_id]
    );
    if (existingCandidate.rows.length > 0) {
      return res.status(400).json({ error: 'User is already a candidate' });
    }

    const newCandidate = await db.query(`
      INSERT INTO election_candidates (election_id, user_id, position, manifesto)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [id, user_id, position, manifesto]);

    res.status(201).json({ 
      message: 'Candidate added successfully',
      candidate: newCandidate.rows[0]
    });
  } catch (error) {
    console.error('Add candidate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Vote in election
router.post('/:id/vote', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { candidate_id } = req.body;

    // Validate input
    if (!candidate_id) {
      return res.status(400).json({ error: 'Candidate ID is required' });
    }

    // Check if election exists and is active
    const election = await db.query('SELECT * FROM elections WHERE id = $1 AND status = $2', [id, 'active']);
    if (election.rows.length === 0) {
      return res.status(400).json({ error: 'Election not found or not active' });
    }

    // Check if candidate exists and belongs to this election
    const candidate = await db.query(
      'SELECT * FROM election_candidates WHERE id = $1 AND election_id = $2',
      [candidate_id, id]
    );
    if (candidate.rows.length === 0) {
      return res.status(404).json({ error: 'Candidate not found in this election' });
    }

    // Check if user already voted in this election (ENFORCE ONE VOTE PER ELECTION)
    const existingVote = await db.query(
      'SELECT * FROM election_votes WHERE election_id = $1 AND voter_id = $2',
      [id, req.user.id]
    );
    if (existingVote.rows.length > 0) {
      return res.status(400).json({ 
        error: 'You have already voted in this election. Only one vote per member is allowed per election.',
        hasVoted: true 
      });
    }

    // Additional validation: Check if voting is currently active
    const now = new Date();
    const startTime = new Date(election.rows[0].start_date);
    const endTime = new Date(election.rows[0].end_date);
    
    if (now < startTime) {
      return res.status(400).json({ error: 'Voting has not started yet' });
    }
    
    if (now > endTime) {
      return res.status(400).json({ error: 'Voting has ended' });
    }

    // Record vote with additional validation
    const voteResult = await db.query(`
      INSERT INTO election_votes (election_id, voter_id, candidate_id, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING *
    `, [id, req.user.id, candidate_id]);

    console.log(`Vote recorded: User ${req.user.id} voted for candidate ${candidate_id} in election ${id}`);

    res.json({ 
      message: 'Vote recorded successfully. You can only vote once per election.',
      voteId: voteResult.rows[0].id
    });
  } catch (error) {
    console.error('Vote error:', error);
    
    // Handle unique constraint violations
    if (error.code === '23505') { // PostgreSQL unique constraint violation
      return res.status(400).json({ 
        error: 'You have already voted in this election. Only one vote per member is allowed per election.',
        hasVoted: true 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check if user has voted
router.get('/:id/vote-status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const vote = await db.query(
      'SELECT * FROM election_votes WHERE election_id = $1 AND voter_id = $2',
      [id, req.user.id]
    );

    res.json({ hasVoted: vote.rows.length > 0 });
  } catch (error) {
    console.error('Check vote status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// SSE endpoint for real-time vote updates
router.get('/:id/vote-updates', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verify election exists
    const election = await db.query('SELECT * FROM elections WHERE id = $1', [id]);
    if (election.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }
    
    // Set SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control, Authorization',
      'Access-Control-Allow-Methods': 'GET',
      'X-Accel-Buffering': 'no' // Disable proxy buffering
    });

    // Send initial vote counts
    const voteCounts = await db.query(`
      SELECT candidate_id, COUNT(*) as vote_count
      FROM election_votes
      WHERE election_id = $1
      GROUP BY candidate_id
    `, [id]);

    console.log('SSE: Sending initial vote counts:', voteCounts.rows);
    res.write(`data: ${JSON.stringify({ type: 'vote_counts', data: voteCounts.rows })}\n\n`);

    // Keep track of previous vote counts to avoid unnecessary updates
    let previousVoteCounts = voteCounts.rows;
    let lastUpdateTime = Date.now();

    // Keep connection alive and send updates
    const interval = setInterval(async () => {
      try {
        const updatedVoteCounts = await db.query(`
          SELECT candidate_id, COUNT(*) as vote_count
          FROM election_votes
          WHERE election_id = $1
          GROUP BY candidate_id
        `, [id]);

        // Check if vote counts have actually changed
        const hasChanged = JSON.stringify(updatedVoteCounts.rows) !== JSON.stringify(previousVoteCounts);
        
        if (hasChanged) {
          console.log('SSE: Vote counts changed, sending update:', updatedVoteCounts.rows);
          res.write(`data: ${JSON.stringify({ type: 'vote_counts', data: updatedVoteCounts.rows })}\n\n`);
          previousVoteCounts = updatedVoteCounts.rows;
          lastUpdateTime = Date.now();
        } else {
          // Only log every 60 seconds to reduce spam
          const timeSinceLastLog = Date.now() - lastUpdateTime;
          if (timeSinceLastLog > 60000) {
            console.log('SSE: No vote count changes, skipping update');
            lastUpdateTime = Date.now();
          }
        }
      } catch (error) {
        console.error('SSE error:', error);
        clearInterval(interval);
        res.end();
      }
    }, 10000); // Update every 10 seconds

    // Clean up on client disconnect
    req.on('close', () => {
      console.log('SSE: Client disconnected, cleaning up');
      clearInterval(interval);
      res.end();
    });

    // Handle errors
    req.on('error', (error) => {
      console.error('SSE request error:', error);
      clearInterval(interval);
      res.end();
    });

  } catch (error) {
    console.error('SSE setup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get election results with winner determination
router.get('/:id/results', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get election details
    const election = await db.query('SELECT * FROM elections WHERE id = $1', [id]);
    if (election.rows.length === 0) {
      return res.status(404).json({ error: 'Election not found' });
    }

    // Get all candidates with their vote counts - using the correct column name
    const candidates = await db.query(`
      SELECT 
        ec.id,
        ec.user_id,
        ec.position,
        u.first_name,
        u.last_name,
        u.email,
        up.profile_picture,
        COUNT(ev.id) as vote_count
      FROM election_candidates ec
      LEFT JOIN users u ON ec.user_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      LEFT JOIN election_votes ev ON ec.id = ev.candidate_id
      WHERE ec.election_id = $1
      GROUP BY ec.id, ec.user_id, ec.position, u.first_name, u.last_name, u.email, up.profile_picture
      ORDER BY vote_count DESC
    `, [id]);

    // Determine winner(s)
    const candidatesWithVotes = candidates.rows;
    let winner = null;
    let isTie = false;

    if (candidatesWithVotes.length > 0) {
      const maxVotes = Math.max(...candidatesWithVotes.map(c => parseInt(c.vote_count)));
      const winners = candidatesWithVotes.filter(c => parseInt(c.vote_count) === maxVotes);
      
      if (winners.length === 1) {
        winner = winners[0];
      } else if (winners.length > 1) {
        isTie = true;
        winner = winners; // Array of tied winners
      }
    }

    // Check if election has ended
    const now = new Date();
    const endTime = new Date(election.rows[0].end_date);
    const hasEnded = now > endTime;

    res.json({
      election: election.rows[0],
      candidates: candidatesWithVotes,
      winner: winner,
      isTie: isTie,
      hasEnded: hasEnded,
      totalVotes: candidatesWithVotes.reduce((sum, c) => sum + parseInt(c.vote_count), 0)
    });
  } catch (error) {
    console.error('Get election results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 