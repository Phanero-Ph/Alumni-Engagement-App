const jwt = require('jsonwebtoken');

console.log('🔍 Testing JWT token validation...');

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywiZW1haWwiOiJ3dWVzZXByYWlzZUBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc1MzcxMzY3OSwiZXhwIjoxNzUzODAwMDc5fQ.Y4vZ0KyC9XADXBkMvoWzhLb1D4AdCXLqYtI_zXRB3PU';

console.log('🔍 JWT_SECRET:', process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');

try {
  const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production');
  console.log('✅ Token is valid:', decoded);
} catch (error) {
  console.log('❌ Token is invalid:', error.message);
} 