const { Pool } = require('pg');
require('dotenv').config({ path: './config.env' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function testAttendeesTable() {
  try {
    console.log('Testing event_attendees table...');
    
    // Check if table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'event_attendees'
      );
    `);
    
    console.log('Table exists:', tableCheck.rows[0].exists);
    
    if (tableCheck.rows[0].exists) {
      // Check table structure
      const structure = await pool.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'event_attendees'
        ORDER BY ordinal_position;
      `);
      
      console.log('Table structure:');
      structure.rows.forEach(row => {
        console.log(`  ${row.column_name}: ${row.data_type}`);
      });
      
      // Check if there's any data
      const dataCount = await pool.query('SELECT COUNT(*) FROM event_attendees');
      console.log('Total attendees records:', dataCount.rows[0].count);
      
      // Show some sample data
      const sampleData = await pool.query('SELECT * FROM event_attendees LIMIT 5');
      console.log('Sample data:', sampleData.rows);
    }
    
  } catch (error) {
    console.error('Error testing attendees table:', error);
  } finally {
    await pool.end();
  }
}

testAttendeesTable(); 