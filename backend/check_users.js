const db = require('./db');

async function checkUsers() {
  try {
    console.log('Checking users in database...');
    
    const result = await db.query(`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.created_at
      FROM users u
      ORDER BY u.created_at DESC
    `);
    
    console.log('Found', result.rows.length, 'users:');
    result.rows.forEach(user => {
      console.log(`- ID: ${user.id}, Email: ${user.email}, Name: ${user.first_name} ${user.last_name}, Role: ${user.role}`);
    });
    
    // Also check user_profiles
    const profiles = await db.query(`
      SELECT up.user_id, up.membership_status, u.email
      FROM user_profiles up
      JOIN users u ON up.user_id = u.id
      ORDER BY up.user_id
    `);
    
    console.log('\nUser profiles:');
    profiles.rows.forEach(profile => {
      console.log(`- User ID: ${profile.user_id}, Email: ${profile.email}, Status: ${profile.membership_status}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

checkUsers(); 