const express = require('express');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Add at the top, after router is defined





// Create user (admin only)
router.post('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {

    
    const {
      email,
      password,
      firstName,
      surname,
      middleName,
      role,
      faculty,
      department,
      graduationYear,
      matricNumber,
      bio,
      contactInfo,
      professionalInfo,
      skills,
      profilePicture,
      chapter,
      gender,
      dateOfBirth,
      affiliation,
      alumniId,
      degree,
      profileVisibility,
      adminRole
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
      'INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, first_name, last_name, role',
      [email, passwordHash, firstName, surname, role || 'user']
    );


    // Create user profile

    await db.query(`
      INSERT INTO user_profiles (
        user_id, faculty, department, graduation_year, matric_number, bio,
        contact_info, professional_info, skills, profile_picture, middle_name,
        chapter, gender, date_of_birth, affiliation, alumni_id, degree, profile_visibility, admin_role, membership_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
    `, [
      newUser.rows[0].id, faculty, department, graduationYear, matricNumber, bio,
      JSON.stringify(contactInfo || {}), JSON.stringify(professionalInfo || {}), JSON.stringify(skills || []), profilePicture, middleName,
      chapter, gender, dateOfBirth, affiliation, alumniId, degree, profileVisibility, adminRole, 'active'
    ]);


    res.status(201).json({
      message: 'User created successfully',
      user: newUser.rows[0]
    });
  } catch (error) {
    console.error('[CREATE USER] Error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Get alumni directory (public endpoint for authenticated users)
router.get('/directory', authenticateToken, async (req, res) => {
  try {

    
    // First, let's check what users exist
    const allUsers = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.created_at
      FROM users u
      ORDER BY u.created_at DESC
    `);


    const alumni = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.membership_status AS status, u.created_at,
             up.faculty, up.department, up.graduation_year, up.matric_number, up.bio, 
             up.profile_picture, up.contact_info, up.professional_info, up.skills,
             up.middle_name, up.unique_id_number, up.chapter, up.gender, up.date_of_birth,
             up.affiliation, up.alumni_id, up.degree, up.profile_visibility
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE u.role != 'admin'
      ORDER BY u.first_name, u.last_name
    `);



    // Also try a simpler query without the JOIN to see if that's the issue
    const simpleAlumni = await db.query(`
      SELECT id, email, first_name, last_name, role, created_at
      FROM users
      WHERE role != 'admin'
      ORDER BY first_name, last_name
    `);


    // Return the real database results

    res.json({ alumni: alumni.rows });
  } catch (error) {
    console.error('[DIRECTORY] Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users for admin (including admins)
router.get('/admin/all', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const users = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.membership_status AS status, u.created_at,
             up.faculty, up.department, up.graduation_year, up.matric_number, up.bio, 
             up.profile_picture, up.contact_info, up.professional_info, up.skills,
             up.middle_name, up.unique_id_number, up.chapter, up.gender, up.date_of_birth,
             up.affiliation, up.alumni_id, up.degree, up.profile_visibility
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      ORDER BY u.first_name, u.last_name
    `);

    res.json({ alumni: users.rows });
  } catch (error) {
    console.error('Get all users for admin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Debug endpoint to check all users
router.get('/debug/all-users', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const allUsers = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.membership_status AS status, u.created_at
      FROM users u
      ORDER BY u.created_at DESC
    `);

    console.log('All users in database:', allUsers.rows);
    res.json({ 
      totalUsers: allUsers.rows.length,
      users: allUsers.rows 
    });
  } catch (error) {
    console.error('Debug all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get alumni for election candidate selection
router.get('/alumni/candidates', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    // First, let's see all users and their membership status
    const allUsers = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.membership_status AS status,
             up.profile_picture, up.bio
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      ORDER BY u.first_name, u.last_name
    `);

    console.log('🔍 [Candidates] All users found:', allUsers.rows.length);
    console.log('🔍 [Candidates] Users with status:', allUsers.rows.map(u => ({ 
      id: u.id, 
      name: `${u.first_name} ${u.last_name}`, 
      status: u.status, 
      role: u.role 
    })));

    // Filter for active members (but also include users with NULL status for now)
    const alumni = allUsers.rows.filter(user => 
      user.status === 'active' || user.status === null || user.status === undefined
    );

    console.log('🔍 [Candidates] Filtered candidates:', alumni.length);
    console.log('🔍 [Candidates] Final candidates:', alumni.map(u => ({ 
      id: u.id, 
      name: `${u.first_name} ${u.last_name}`, 
      status: u.status, 
      role: u.role 
    })));

    res.json({ users: alumni });
  } catch (error) {
    console.error('Get alumni for candidates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (with pagination)
router.get('/', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const users = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.membership_status AS status, u.created_at,
             up.faculty, up.department, up.graduation_year, up.matric_number, up.profile_picture
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      ORDER BY u.created_at DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const totalCount = await db.query('SELECT COUNT(*) FROM users');
    const totalPages = Math.ceil(totalCount.rows[0].count / limit);

    res.json({
      users: users.rows,
      pagination: {
        page,
        limit,
        total: parseInt(totalCount.rows[0].count),
        totalPages
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to safely parse PostgreSQL arrays and JSON
const safeParseField = (field, defaultValue = null) => {
  if (!field) return defaultValue;
  
  try {
    // If it's already an object (from database), return it
    if (typeof field === 'object' && field !== null) {
      return field;
    }
    
    // If it's a string, try to parse as JSON first
    if (typeof field === 'string') {
      // Check if it looks like a JSON object (has key-value pairs with quotes)
      if (field.includes('":"') || field.includes('":"')) {
        // It's a JSON object, parse it normally
        return JSON.parse(field);
      }
      
      // Handle PostgreSQL array format: {"item1","item2","item3"}
      if (field.startsWith('{') && field.endsWith('}')) {
        const content = field.slice(1, -1);
        const items = content.split(',').map(item => {
          // Remove quotes and trim
          return item.replace(/^"/, '').replace(/"$/, '').trim();
        }).filter(item => item.length > 0);
        return items;
      }
    }
    
    // Try to parse as JSON as a fallback
    return JSON.parse(field);
  } catch (error) {
    console.error('🔍 [Get User] Error parsing field:', error);
    return defaultValue;
  }
};

// Get user by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
      const userId = req.params.id;
      console.log('🔍 [Get User] Fetching user with ID:', userId);
    
    const result = await db.query(`
      SELECT u.*, up.* 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
      `, [userId]);

    if (result.rows.length === 0) {
      console.log('🔍 [Get User] No user found for ID:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    console.log('🔍 [Get User] Found user:', { id: user.id, email: user.email, role: user.role });
    
    // Transform the user data with safe JSON parsing
    const transformedUser = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      middleName: user.middle_name,
      role: user.role,
      faculty: user.faculty,
      department: user.department,
      graduationYear: user.graduation_year,
      matricNumber: user.matric_number,
      bio: user.bio,
      profilePicture: user.profile_picture,
      contactInfo: safeParseField(user.contact_info, {}),
      professionalInfo: safeParseField(user.professional_info, {}),
      skills: safeParseField(user.skills, []),
      status: user.membership_status,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      chapter: user.chapter,
      gender: user.gender,
      dateOfBirth: user.date_of_birth,
      affiliation: user.affiliation,
      alumniId: user.alumni_id,
      degree: user.degree,
      profileVisibility: user.profile_visibility,
      adminRole: user.admin_role
    };
    
    console.log('🔍 [Get User] Raw contact_info from DB:', user.contact_info);
    console.log('🔍 [Get User] Parsed contactInfo:', transformedUser.contactInfo);
    console.log('🔍 [Get User] Raw professional_info from DB:', user.professional_info);
    console.log('🔍 [Get User] Parsed professionalInfo:', transformedUser.professionalInfo);
    
    console.log('🔍 [Get User] Successfully transformed user data');
    res.json({ user: transformedUser });
  } catch (error) {
    console.error('🔍 [Get User] Error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Update user
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🔍 [Update User] Updating user ID:', id);
    console.log('🔍 [Update User] Request body:', req.body);
    
    const { 
      first_name, 
      last_name, 
      faculty, 
      department, 
      graduation_year, 
      matric_number, 
      bio, 
      contact_info, 
      professional_info, 
      skills,
      profile_picture,
      // New fields from the form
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

    console.log('🔍 [Update User] Extracted fields:', {
      first_name, last_name, faculty, department, graduation_year, matric_number,
      bio, contact_info, professional_info, skills, middle_name, unique_id_number,
      chapter, gender, date_of_birth, affiliation, alumni_id, degree, profile_visibility
    });

    // Check if user exists and user has permission
    if (req.user.id !== parseInt(id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Update user basic info
    await db.query(
      'UPDATE users SET first_name = $1, last_name = $2, updated_at = NOW() WHERE id = $3',
      [first_name, last_name, id]
    );

    // Update or create user profile with all fields including membership
    const profileExists = await db.query('SELECT id FROM user_profiles WHERE user_id = $1', [id]);
    
    if (profileExists.rows.length > 0) {
      console.log('🔍 [Update User] Updating existing profile for user:', id);
      await db.query(`
        UPDATE user_profiles 
        SET faculty = $1, department = $2, graduation_year = $3, matric_number = $4, 
            bio = $5, contact_info = $6, professional_info = $7, skills = $8,
            profile_picture = $9, middle_name = $10, unique_id_number = $11, chapter = $12, 
            gender = $13, date_of_birth = $14, affiliation = $15, alumni_id = $16, 
            degree = $17, profile_visibility = $18, membership_payment_date = $19,
            membership_expiry_date = $20, membership_status = $21, updated_at = NOW()
        WHERE user_id = $22
      `, [
        faculty, department, graduation_year, matric_number, bio, contact_info, 
        professional_info, skills, profile_picture, middle_name, unique_id_number, chapter, gender,
        date_of_birth, affiliation, alumni_id, degree, profile_visibility, 
        membership_payment_date, membership_expiry_date, membership_status, id
      ]);
    } else {
      console.log('🔍 [Update User] Creating new profile for user:', id);
      await db.query(`
        INSERT INTO user_profiles (
          user_id, faculty, department, graduation_year, matric_number, bio, 
          contact_info, professional_info, skills, profile_picture, middle_name, unique_id_number, 
          chapter, gender, date_of_birth, affiliation, alumni_id, degree, profile_visibility,
          membership_payment_date, membership_expiry_date, membership_status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
      `, [
        id, faculty, department, graduation_year, matric_number, bio, contact_info, 
        professional_info, skills, profile_picture, middle_name, unique_id_number, chapter, gender,
        date_of_birth, affiliation, alumni_id, degree, profile_visibility,
        membership_payment_date, membership_expiry_date, membership_status
      ]);
    }

    console.log('🔍 [Update User] Profile update completed successfully for user:', id);
    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('🔍 [Update User] Error:', error);
    console.error('🔍 [Update User] Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      hint: error.hint
    });
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Delete user (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user statistics (admin only)
router.get('/stats/overview', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const totalUsers = await db.query('SELECT COUNT(*) FROM users');
    const activeUsers = await db.query('SELECT COUNT(*) FROM users u LEFT JOIN user_profiles up ON u.id = up.user_id WHERE up.membership_status = $1', ['active']);
    const adminUsers = await db.query('SELECT COUNT(*) FROM users WHERE role = $1', ['admin']);
    
    // Faculty distribution
    const facultyStats = await db.query(`
      SELECT faculty, COUNT(*) as count 
      FROM user_profiles 
      WHERE faculty IS NOT NULL 
      GROUP BY faculty 
      ORDER BY count DESC
    `);

    // Department distribution
    const departmentStats = await db.query(`
      SELECT department, COUNT(*) as count 
      FROM user_profiles 
      WHERE department IS NOT NULL 
      GROUP BY department 
      ORDER BY count DESC
    `);

    // Graduation year trend
    const graduationYearStats = await db.query(`
      SELECT graduation_year, COUNT(*) as count 
      FROM user_profiles 
      WHERE graduation_year IS NOT NULL 
      GROUP BY graduation_year 
      ORDER BY graduation_year DESC
    `);

    res.json({
      totalUsers: parseInt(totalUsers.rows[0].count),
      activeUsers: parseInt(activeUsers.rows[0].count),
      adminUsers: parseInt(adminUsers.rows[0].count),
      facultyDistribution: facultyStats.rows,
      departmentDistribution: departmentStats.rows,
      graduationYearTrend: graduationYearStats.rows
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});



// Get all users for admin panel
router.get('/admin/all', authenticateToken, (req, res, next) => {
  // Temporarily allow access for admin users even if admin_role is null
  if (req.user.role === 'admin') {
    return next();
  }
  return requireRole(['admin'])(req, res, next);
}, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, up.membership_status AS status, u.created_at,
             up.faculty, up.department, up.graduation_year, up.matric_number, up.bio,
             up.profile_picture, up.contact_info, up.professional_info, up.skills,
             up.middle_name, up.unique_id_number, up.chapter, up.gender, up.date_of_birth,
             up.affiliation, up.alumni_id, up.degree, up.profile_visibility,
             up.membership_payment_date, up.membership_expiry_date, up.membership_status
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      ORDER BY u.created_at DESC
    `);

    const alumni = result.rows.map(user => {
      // Parse JSON fields
      let contact_info = {};
      let professional_info = {};
      let skills = [];

      if (user.contact_info && typeof user.contact_info === 'string') {
        try {
          contact_info = JSON.parse(user.contact_info);
        } catch (error) {
          console.log('Failed to parse contact_info for user:', user.id);
          contact_info = {};
        }
      } else if (user.contact_info) {
        contact_info = user.contact_info;
      }

      if (user.professional_info && typeof user.professional_info === 'string') {
        try {
          professional_info = JSON.parse(user.professional_info);
        } catch (error) {
          console.log('Failed to parse professional_info for user:', user.id);
          professional_info = {};
        }
      } else if (user.professional_info) {
        professional_info = user.professional_info;
      }

      if (user.skills && typeof user.skills === 'string') {
        try {
          skills = JSON.parse(user.skills);
          if (!Array.isArray(skills)) {
            skills = Object.values(skills);
          }
        } catch (error) {
          console.log('Failed to parse skills for user:', user.id);
          // Handle malformed JSON by manually parsing
          try {
            const skillsString = user.skills.replace(/^\{|\}$/g, '');
            const skillsArray = skillsString.split(',').map(skill => 
              skill.trim().replace(/^"|"$/g, '') // Remove quotes
            ).filter(skill => skill.length > 0);
            skills = skillsArray;
          } catch (manualError) {
            console.log('Failed to manually parse skills for user:', user.id);
            skills = [];
          }
        }
      } else if (Array.isArray(user.skills)) {
        skills = user.skills;
      }

      return {
        ...user,
        contact_info,
        professional_info,
        skills
      };
    });

    res.json({ alumni });
  } catch (error) {
    console.error('Get admin all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 