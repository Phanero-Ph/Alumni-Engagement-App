const fetch = require('node-fetch');

async function testLikeFunctionality() {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywiZW1haWwiOiJ3dWVzZXByYWlzZUBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc1MzcxMzY3OSwiZXhwIjoxNzUzODAwMDc5fQ.Y4vZ0KyC9XADXBkMvoWzhLb1D4AdCXLqYtI_zXRB3PU';
  
  console.log('🔍 Testing like functionality...');
  console.log('🔍 Token:', token);
  
  try {
    // Test liking post ID 1
    const response = await fetch('http://localhost:3002/api/community/posts/1/like', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('🔍 Response status:', response.status);
    console.log('🔍 Response headers:', response.headers);
    
    const data = await response.text();
    console.log('🔍 Response body:', data);
    
    if (response.ok) {
      console.log('✅ Success! Like toggled.');
    } else {
      console.log('❌ Error:', response.status, data);
    }
  } catch (error) {
    console.error('❌ Network error:', error.message);
  }
}

testLikeFunctionality(); 