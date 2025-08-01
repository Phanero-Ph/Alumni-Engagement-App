const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: './config.env' });

async function testAdminLogin() {
  try {
    // First, let's hash a password for the admin user
    const password = 'admin123';
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    console.log('Password hash for admin123:', passwordHash);
    
    // Generate a test token for the admin user
    const token = jwt.sign(
      { 
        id: 4, 
        email: 'admin@example.com', 
        role: 'admin' 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    console.log('Test admin token:', token);
    console.log('Use this token to test the API endpoints');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

testAdminLogin(); 