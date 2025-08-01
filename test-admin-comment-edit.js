const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3002/api';

async function testAdminCommentEdit() {
  console.log('🔍 Testing admin comment editing functionality...\n');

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
        title: 'Test Post for Comment Edit',
        content: 'This is a test post to verify comment editing',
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
    console.log('✅ Test post created successfully\n');

    // Create a test comment
    console.log('3. Creating a test comment...');
    const commentResponse = await fetch(`${BASE_URL}/community/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        content: 'This is a test comment that will be edited by admin'
      })
    });

    const commentData = await commentResponse.json();
    console.log('Comment creation response:', commentData);

    if (!commentData.comment) {
      console.error('❌ Failed to create test comment');
      return;
    }

    const commentId = commentData.comment.id;
    console.log('✅ Test comment created successfully\n');

    // Edit the comment as admin
    console.log('4. Editing comment as admin...');
    const editResponse = await fetch(`${BASE_URL}/community/comments/${commentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        content: 'This comment has been edited by admin'
      })
    });

    const editData = await editResponse.json();
    console.log('Comment edit response:', editData);

    if (editData.comment) {
      console.log('✅ Comment edited successfully by admin');
    } else {
      console.error('❌ Failed to edit comment as admin');
    }

    // Delete the comment as admin
    console.log('\n5. Deleting comment as admin...');
    const deleteResponse = await fetch(`${BASE_URL}/community/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const deleteData = await deleteResponse.json();
    console.log('Comment delete response:', deleteData);

    if (deleteData.message) {
      console.log('✅ Comment deleted successfully by admin');
    } else {
      console.error('❌ Failed to delete comment as admin');
    }

    console.log('\n🎉 Admin comment editing test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testAdminCommentEdit(); 