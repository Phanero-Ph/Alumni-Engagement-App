const db = require('./db');

async function checkAdminUsers() {
  try {
    const result = await db.query('SELECT id, email, role FROM users WHERE role = $1', ['admin']);
    console.log('Admin users:', result.rows);
    
    if (result.rows.length === 0) {
      console.log('No admin users found. Creating one...');
      
      // Create an admin user
      const adminUser = await db.query(
        'INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, first_name, last_name, role',
        ['admin@alumnikonnect.com', '$2a$10$dummy.hash.for.testing', 'Admin', 'User', 'admin']
      );
      
      console.log('Created admin user:', adminUser.rows[0]);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkAdminUsers(); 