const fetch = require('node-fetch');

async function testLikeDebug() {
  console.log('🔍 Testing like functionality with full debugging...');
  
  // Test login first
  console.log('\n1. Testing login...');
  const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: 'wuesepraise@gmail.com',
      password: '123456'
    })
  });
  
  const loginData = await loginResponse.json();
  console.log('Login status:', loginResponse.status);
  console.log('Login response:', loginData);
  
  if (!loginData.token) {
    console.log('❌ Login failed, cannot test like functionality');
    return;
  }
  
  const token = loginData.token;
  console.log('✅ Login successful, token:', token.substring(0, 50) + '...');
  
  // Test /auth/me endpoint
  console.log('\n2. Testing /auth/me endpoint...');
  const meResponse = await fetch('http://localhost:3002/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const meData = await meResponse.json();
  console.log('Me endpoint status:', meResponse.status);
  console.log('Me endpoint response:', meData);
  
  // Test like functionality
  console.log('\n3. Testing like functionality...');
  const likeResponse = await fetch('http://localhost:3002/api/community/posts/1/like', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  console.log('Like endpoint status:', likeResponse.status);
  console.log('Like endpoint headers:', likeResponse.headers);
  
  const likeData = await likeResponse.text();
  console.log('Like endpoint response:', likeData);
  
  if (likeResponse.ok) {
    console.log('✅ Like functionality works!');
  } else {
    console.log('❌ Like functionality failed');
  }
}

testLikeDebug().catch(console.error); 