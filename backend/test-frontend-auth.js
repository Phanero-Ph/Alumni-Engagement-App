// Test script to log in and create a community post
const fetch = require('node-fetch');

async function testFrontendAuth() {
  try {
    console.log('🔍 Testing frontend authentication...');
    
    // Step 1: Login
    const loginResponse = await fetch('http://localhost:3002/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'wuesepraise@gmail.com',
        password: '123456'
      })
    });

    const loginData = await loginResponse.json();
    console.log('🔍 Login response:', loginData);

    if (!loginData.token) {
      console.error('🔍 Login failed!');
      return;
    }

    // Step 2: Test community post creation with the token
    console.log('🔍 Testing community post creation with token...');
    const postResponse = await fetch('http://localhost:3002/api/community/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify({
        title: 'Frontend Test Post',
        content: 'This is a test post from the frontend',
        post_type: 'discussion',
        tags: ['test', 'frontend'],
        is_anonymous: false
      })
    });

    const postData = await postResponse.json();
    console.log('🔍 Post creation response:', postData);

    if (postData.post) {
      console.log('✅ SUCCESS: Post created successfully!');
      console.log('🔍 Post ID:', postData.post.id);
      console.log('🔍 Post Title:', postData.post.title);
    } else {
      console.error('❌ FAILED: Post creation failed!');
      console.error('🔍 Error:', postData);
    }

  } catch (error) {
    console.error('🔍 Error:', error);
  }
}

testFrontendAuth(); 