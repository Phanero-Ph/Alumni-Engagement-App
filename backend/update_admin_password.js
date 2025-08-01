const db = require('./db');
const bcrypt = require('bcryptjs');

async function updateAdminPassword() {
  try {
    const password = 'admin123';
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    console.log('Updating admin password...');
    
    const result = await db.query(
      'UPDATE users SET password_hash = $1 WHERE email = $2 RETURNING id, email, role',
      [passwordHash, 'admin@example.com']
    );
    
    console.log('Updated admin user:', result.rows[0]);
    console.log('Admin login credentials:');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

updateAdminPassword(); 