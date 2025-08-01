const fetch = require('node-fetch');

async function testCommunityAPI() {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywiZW1haWwiOiJ3dWVzZXByYWlzZUBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc1MzcxMzY3OSwiZXhwIjoxNzUzODAwMDc5fQ.Y4vZ0KyC9XADXBkMvoWzhLb1D4AdCXLqYtI_zXRB3PU';
  
  console.log('🔍 Testing community post creation...');
  console.log('🔍 Token:', token);
  
  try {
    const response = await fetch('http://localhost:3002/api/community/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Test Post from Node.js',
        content: 'This is a test post created from Node.js',
        post_type: 'discussion',
        tags: ['test'],
        is_anonymous: false
      })
    });
    
    console.log('🔍 Response status:', response.status);
    console.log('🔍 Response headers:', response.headers);
    
    const data = await response.text();
    console.log('🔍 Response body:', data);
    
    if (response.ok) {
      console.log('✅ Success! Post created.');
    } else {
      console.log('❌ Error:', response.status, data);
    }
  } catch (error) {
    console.error('❌ Network error:', error.message);
  }
}

testCommunityAPI(); 