const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3002/api';

async function testAdminPostActions() {
  console.log('🔍 Testing admin post edit and delete functionality...\n');

  try {
    // Login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password123'
      })
    });

    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);

    if (!loginData.token) {
      console.error('❌ Failed to login as admin');
      return;
    }

    const token = loginData.token;
    console.log('✅ Admin login successful\n');

    // Create a test post
    console.log('2. Creating a test post...');
    const postResponse = await fetch(`${BASE_URL}/community/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Test Post for Admin Actions',
        content: 'This is a test post that will be edited and deleted by admin',
        post_type: 'discussion',
        tags: ['test', 'admin']
      })
    });

    const postData = await postResponse.json();
    console.log('Post creation response:', postData);

    if (!postData.post) {
      console.error('❌ Failed to create test post');
      return;
    }

    const postId = postData.post.id;
    console.log('✅ Test post created successfully with ID:', postId, '\n');

    // Edit the post as admin
    console.log('3. Editing the post as admin...');
    const editResponse = await fetch(`${BASE_URL}/community/posts/${postId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Test Post for Admin Actions - EDITED',
        content: 'This post has been edited by admin',
        post_type: 'discussion',
        tags: ['test', 'admin', 'edited'],
        is_anonymous: false
      })
    });

    const editData = await editResponse.json();
    console.log('Edit response status:', editResponse.status);
    console.log('Edit response:', editData);

    if (editResponse.ok) {
      console.log('✅ Post edited successfully by admin');
    } else {
      console.error('❌ Failed to edit post as admin');
      console.error('Status:', editResponse.status);
      console.error('Response:', editData);
    }

    console.log('\n4. Deleting the post as admin...');
    const deleteResponse = await fetch(`${BASE_URL}/community/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const deleteData = await deleteResponse.json();
    console.log('Delete response status:', deleteResponse.status);
    console.log('Delete response:', deleteData);

    if (deleteResponse.ok) {
      console.log('✅ Post deleted successfully by admin');
    } else {
      console.error('❌ Failed to delete post as admin');
      console.error('Status:', deleteResponse.status);
      console.error('Response:', deleteData);
    }

    console.log('\n🎉 Admin post actions test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testAdminPostActions(); 