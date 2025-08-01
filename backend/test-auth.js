const fetch = require('node-fetch');

async function testAuth() {
  try {
    // Test login
    console.log('🔍 Testing login...');
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'wuesepraise@gmail.com',
        password: 'password123'
      })
    });

    const loginData = await loginResponse.json();
    console.log('🔍 Login response:', loginData);

    if (loginData.token) {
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

testAuth(); 