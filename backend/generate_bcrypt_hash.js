const bcrypt = require('bcryptjs');

const password = 'AlumniSuperAdmin2024!'; // You can change this to any password you want
const saltRounds = 10;
 
bcrypt.hash(password, saltRounds, function(err, hash) {
  if (err) throw err;
  console.log('Password:', password);
  console.log('Bcrypt hash:', hash);
}); 