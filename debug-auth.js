// Debug script to test authentication and API requests
const token = localStorage.getItem('auth_token');
const user = JSON.parse(localStorage.getItem('current_user') || '{}');

console.log('🔍 Debug Info:');
console.log('Token:', token);
console.log('User:', user);

// Test the API request manually
async function testAPI() {
  try {
    const response = await fetch('http://localhost:3002/api/community/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Debug Test Post',
        content: 'This is a debug test post',
        post_type: 'discussion',
        tags: ['debug'],
        is_anonymous: false
      })
    });

    console.log('🔍 Response status:', response.status);
    const responseText = await response.text();
    console.log('🔍 Response body:', responseText);

    if (response.ok) {
      console.log('✅ Success!');
    } else {
      console.log('❌ Failed!');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run the test
testAPI(); 