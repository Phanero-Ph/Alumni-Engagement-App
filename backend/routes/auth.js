const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
require('dotenv').config({ path: './config.env' });

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { 
      email, 
      password, 
      first_name, 
      last_name,
      // Profile fields
      faculty,
      department,
      graduation_year,
      matric_number,
      bio,
      contact_info,
      professional_info,
      skills,
      profile_picture,
      middle_name,
      unique_id_number,
      chapter,
      gender,
      date_of_birth,
      affiliation,
      alumni_id,
      degree,
      profile_visibility,
      // Membership fields
      membership_payment_date,
      membership_expiry_date,
      membership_status
    } = req.body;

    // Check if user already exists
    const existingUser = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user
    const newUser = await db.query(
      'INSERT INTO users (email, password_hash, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING id, email, first_name, last_name, role',
      [email, passwordHash, first_name, last_name]
    );

    // Create user profile with all fields including membership
    await db.query(`
      INSERT INTO user_profiles (
        user_id, faculty, department, graduation_year, matric_number, bio,
        contact_info, professional_info, skills, profile_picture, middle_name,
        unique_id_number, chapter, gender, date_of_birth, affiliation, alumni_id,
        degree, profile_visibility, membership_payment_date, membership_expiry_date,
        membership_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
    `, [
      newUser.rows[0].id, faculty, department, graduation_year, matric_number, bio,
      contact_info, professional_info, skills, profile_picture, middle_name,
      unique_id_number, chapter, gender, date_of_birth, affiliation, alumni_id,
      degree, profile_visibility, membership_payment_date, membership_expiry_date,
      membership_status
    ]);

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: newUser.rows[0].id, 
        email: newUser.rows[0].email, 
        role: newUser.rows[0].role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: newUser.rows[0],
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;


    // Find user with profile
    const user = await db.query(`
      SELECT u.*, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.email = $1
    `, [email]);
    
    if (user.rows.length === 0) {

      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
    

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.rows[0].id, 
        email: user.rows[0].email, 
        role: user.rows[0].role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user.rows[0].id,
        email: user.rows[0].email,
        first_name: user.rows[0].first_name,
        last_name: user.rows[0].last_name,
        role: user.rows[0].role,
        admin_role: user.rows[0].admin_role
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [decoded.id]);
    
    if (user.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: user.rows[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router; 