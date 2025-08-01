const express = require('express');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const router = express.Router();

// Get all jobs
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM jobs ORDER BY created_at DESC');
    res.json({ jobs: result.rows });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get job by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ job: result.rows[0] });
  } catch (error) {
    console.error('Get job by id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new job (admin only)
router.post('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    let { title, company, location, description, requirements, posted_by, application_link, salary_range, contact_email, application_deadline } = req.body;
    
    console.log('🔍 [Create Job] Request body:', req.body);
    console.log('🔍 [Create Job] User from token:', req.user);
    // Ensure requirements is an array
    if (!Array.isArray(requirements)) {
      if (typeof requirements === 'string') {
        requirements = requirements.split('\n').map(r => r.trim()).filter(Boolean);
      } else {
        requirements = [];
      }
    }
    const result = await db.query(
      `INSERT INTO jobs (title, company, location, description, requirements, posted_by, application_link, salary_range, contact_email, application_deadline, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW()) RETURNING *`,
      [title, company, location, description, requirements, posted_by, application_link, salary_range, contact_email, application_deadline]
    );
    
    console.log('🔍 [Create Job] Successfully created job:', result.rows[0]);
    res.status(201).json({ job: result.rows[0] });
  } catch (error) {
    console.error('🔍 [Create Job] Error:', error);
    console.error('🔍 [Create Job] Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      hint: error.hint
    });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a job by id (admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    let { title, company, location, description, requirements, application_link, salary_range, contact_email, application_deadline } = req.body;
    // Ensure requirements is an array
    if (!Array.isArray(requirements)) {
      if (typeof requirements === 'string') {
        requirements = requirements.split('\n').map(r => r.trim()).filter(Boolean);
      } else {
        requirements = [];
      }
    }
    console.log('UPDATE JOB PAYLOAD:', { id, title, company, location, description, requirements, application_link, salary_range, contact_email, application_deadline });
    const result = await db.query(
      `UPDATE jobs SET title = $1, company = $2, location = $3, description = $4, requirements = $5, application_link = $6, salary_range = $7, contact_email = $8, application_deadline = $9, updated_at = NOW() WHERE id = $10 RETURNING *`,
      [title, company, location, description, requirements, application_link, salary_range, contact_email, application_deadline, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ job: result.rows[0] });
  } catch (error) {
    console.error('Update job error:', error.message, error.stack);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Delete a job by id (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM jobs WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 