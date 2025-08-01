const fetch = require('node-fetch');

async function testLogin(email, password) {
  try {
    console.log(`🔍 Testing login for ${email} with password: ${password}`);
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    });

    const loginData = await loginResponse.json();
    console.log('🔍 Login response:', loginData);

    if (loginData.token) {
      console.log('🔍 Login successful! Token:', loginData.token);
      
      // Test community post creation
      console.log('🔍 Testing community post creation...');
      const postResponse = await fetch('http://localhost:3002/api/community/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${loginData.token}`
        },
        body: JSON.stringify({
          title: 'Test Post',
          content: 'This is a test post content',
          post_type: 'discussion',
          tags: ['test'],
          is_anonymous: false
        })
      });

      const postData = await postResponse.json();
      console.log('🔍 Post creation response:', postData);
    }
  } catch (error) {
    console.error('🔍 Error:', error);
  }
}

// Test with different common passwords
const testPasswords = ['password123', 'password', '123456', 'admin', 'test'];

async function testAllPasswords() {
  for (const password of testPasswords) {
    await testLogin('wuesepraise@gmail.com', password);
    console.log('---');
  }
}

testAllPasswords(); 