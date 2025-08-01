const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'alumni_db',
  password: 'PFw=P1D2',
  port: 5432
});

async function checkConstraints() {
  try {
    console.log('🔍 Checking foreign key constraints for community tables...\n');

    // Check foreign key constraints
    const fkQuery = `
      SELECT 
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name, 
        ccu.column_name AS foreign_column_name 
      FROM information_schema.table_constraints AS tc 
      JOIN information_schema.key_column_usage AS kcu 
        ON tc.constraint_name = kcu.constraint_name 
      JOIN information_schema.constraint_column_usage AS ccu 
        ON ccu.constraint_name = tc.constraint_name 
      WHERE tc.constraint_type = 'FOREIGN KEY' 
        AND tc.table_name LIKE 'community_%'
    `;

    const fkResult = await pool.query(fkQuery);
    console.log('Foreign key constraints:');
    fkResult.rows.forEach(row => {
      console.log(`  ${row.table_name}.${row.column_name} -> ${row.foreign_table_name}.${row.foreign_column_name}`);
    });

    console.log('\n🔍 Checking table structures...\n');

    // Check table structures
    const tables = ['community_posts', 'community_comments', 'community_likes', 'community_post_views'];
    
    for (const table of tables) {
      const structureQuery = `
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = $1
        ORDER BY ordinal_position
      `;
      
      const structureResult = await pool.query(structureQuery, [table]);
      console.log(`${table} structure:`);
      structureResult.rows.forEach(row => {
        console.log(`  ${row.column_name}: ${row.data_type} ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
      console.log('');
    }

    console.log('✅ Constraint check completed!');

  } catch (error) {
    console.error('❌ Error checking constraints:', error);
  } finally {
    await pool.end();
  }
}

checkConstraints(); 