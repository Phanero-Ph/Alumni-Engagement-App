const express = require('express');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const router = express.Router();

// Get all news
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM news ORDER BY created_at DESC');
    res.json({ news: result.rows });
  } catch (error) {
    console.error('Get news error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get news by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM news WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'News not found' });
    }
    res.json({ news: result.rows[0] });
  } catch (error) {
    console.error('Get news by id error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create news (admin only)
router.post('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { title, content, author, category, image, tags, published, created_by } = req.body;
    
    console.log('🔍 [Create News] Request body:', req.body);
    console.log('🔍 [Create News] User from token:', req.user);
    console.log('🔍 [Create News] Required fields check:');
    console.log('  - title:', title);
    console.log('  - content:', content);
    console.log('  - author:', author);
    console.log('  - category:', category);
    console.log('  - image:', image);
    console.log('  - created_by:', created_by);
    
    const result = await db.query(
      'INSERT INTO news (title, content, author, category, image, tags, published, created_by, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING *',
      [
        title, 
        content, 
        author || 'Admin', 
        category || 'General', 
        image || null, 
        tags || null, 
        published || false, 
        created_by || 4
      ]
    );
    
    console.log('🔍 [Create News] Successfully created news:', result.rows[0]);
    res.status(201).json({ news: result.rows[0] });
  } catch (error) {
    console.error('🔍 [Create News] Error:', error);
    console.error('🔍 [Create News] Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      hint: error.hint
    });
    res.status(500).json({ error: 'Failed to save article. Please try again.' });
  }
});

// Update news by id (admin only)
router.put('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, author, category, image, tags, published, created_by } = req.body;
    
    console.log('🔍 [Update News] Request body:', req.body);
    
    const result = await db.query(
      'UPDATE news SET title = $1, content = $2, author = $3, category = $4, image = $5, tags = $6, published = $7, created_by = $8, updated_at = NOW() WHERE id = $9 RETURNING *',
      [title, content, author || 'Admin', category || 'General', image || null, tags || null, published || false, created_by || 4, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'News not found' });
    }
    
    console.log('🔍 [Update News] Successfully updated news:', result.rows[0]);
    res.json({ news: result.rows[0] });
  } catch (error) {
    console.error('🔍 [Update News] Error:', error);
    res.status(500).json({ error: 'Failed to update article. Please try again.' });
  }
});

// Delete news by id (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM news WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'News not found' });
    }
    res.json({ message: 'News deleted successfully' });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 