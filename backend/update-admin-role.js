const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  database: 'alumni_engagement',
  user: 'postgres',
  password: 'password',
  port: 5432
});

async function updateAdminRole() {
  try {
    // Update admin users to have 'Super Admin' role
    const result = await pool.query(`
      UPDATE user_profiles 
      SET admin_role = 'Super Admin' 
      WHERE user_id IN (
        SELECT id FROM users WHERE role = 'admin'
      )
    `);
    
    console.log('Updated admin roles:', result.rowCount, 'rows affected');
    
    // Check the updated data
    const checkResult = await pool.query(`
      SELECT u.id, u.email, u.role, up.admin_role
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.role = 'admin'
    `);
    
    console.log('Admin users after update:', checkResult.rows);
    
  } catch (error) {
    console.error('Error updating admin role:', error);
  } finally {
    await pool.end();
  }
}

updateAdminRole(); 