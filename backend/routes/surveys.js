const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all surveys
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM surveys WHERE is_active = true ORDER BY created_at DESC');
    
    // Parse questions JSON for each survey
    const surveys = result.rows.map(survey => ({
      ...survey,
      questions: typeof survey.questions === 'string' ? JSON.parse(survey.questions) : survey.questions
    }));
    
    res.json({ surveys });
  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get survey by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM surveys WHERE id = $1 AND is_active = true', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Survey not found' });
    }
    
    const survey = result.rows[0];
    // Parse questions JSON
    survey.questions = typeof survey.questions === 'string' ? JSON.parse(survey.questions) : survey.questions;
    
    res.json({ survey });
  } catch (error) {
    console.error('Get survey by id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create survey (admin only)
router.post('/', async (req, res) => {
  try {
    const { title, description, questions, created_by } = req.body;
    console.log('CREATE SURVEY REQUEST:', { title, description, questions, created_by });
    
    // Validate required fields
    if (!title || !questions) {
      return res.status(400).json({ error: 'Title and questions are required' });
    }
    
    // Ensure questions is an array
    if (!Array.isArray(questions)) {
      return res.status(400).json({ error: 'Questions must be an array' });
    }
    
    // Convert questions to proper JSON string for PostgreSQL
    const questionsJson = JSON.stringify(questions);
    console.log('Questions JSON:', questionsJson);
    
    // Insert the survey
    const result = await db.query(
      'INSERT INTO surveys (title, description, questions, created_by, created_at, updated_at, is_active) VALUES ($1, $2, $3, $4, NOW(), NOW(), true) RETURNING *',
      [title, description || '', questionsJson, created_by || 1]
    );
    
    const survey = result.rows[0];
    // Parse questions JSON for the response
    survey.questions = typeof survey.questions === 'string' ? JSON.parse(survey.questions) : survey.questions;
    
    console.log('SURVEY CREATED SUCCESSFULLY:', survey);
    res.status(201).json({ survey });
  } catch (error) {
    console.error('Create survey error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Update survey by id (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, questions, is_active } = req.body;
    
    const questionsJson = JSON.stringify(questions);
    
    const result = await db.query(
      'UPDATE surveys SET title = $1, description = $2, questions = $3, is_active = $4, updated_at = NOW() WHERE id = $5 RETURNING *',
      [title, description, questionsJson, is_active !== undefined ? is_active : true, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Survey not found' });
    }
    res.json({ survey: result.rows[0] });
  } catch (error) {
    console.error('Update survey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete survey by id (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM surveys WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Survey not found' });
    }
    res.json({ message: 'Survey deleted successfully' });
  } catch (error) {
    console.error('Delete survey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get survey responses with user information
router.get('/:id/responses', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Join with users table to get user information
    const result = await db.query(`
      SELECT 
        sr.id,
        sr.survey_id,
        sr.user_id,
        sr.answers,
        sr.created_at,
        u.first_name,
        u.last_name,
        u.email
      FROM survey_responses sr
      LEFT JOIN users u ON sr.user_id = u.id
      WHERE sr.survey_id = $1 
      ORDER BY sr.created_at DESC
    `, [id]);
    
    // Parse answers JSON for each response
    const responses = result.rows.map(response => ({
      ...response,
      answers: typeof response.answers === 'string' ? JSON.parse(response.answers) : response.answers,
      user_name: response.first_name && response.last_name 
        ? `${response.first_name} ${response.last_name}` 
        : response.email || 'Anonymous'
    }));
    
    res.json({ responses });
  } catch (error) {
    console.error('Get survey responses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit survey response
router.post('/:id/responses', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, answers } = req.body;
    
    console.log('SUBMIT SURVEY RESPONSE:', { id, user_id, answers });
    
    // Check if user already submitted this survey
    const existingResponse = await db.query(
      'SELECT id FROM survey_responses WHERE survey_id = $1 AND user_id = $2',
      [id, user_id]
    );
    
    if (existingResponse.rows.length > 0) {
      return res.status(400).json({ error: 'User has already submitted this survey' });
    }
    
    // Convert answers to JSON string
    const answersJson = JSON.stringify(answers);
    console.log('Answers JSON:', answersJson);
    
    const result = await db.query(
      'INSERT INTO survey_responses (survey_id, user_id, answers, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *',
      [id, user_id, answersJson]
    );
    

    res.status(201).json({ response: result.rows[0] });
  } catch (error) {
    console.error('Submit survey response error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

module.exports = router; 