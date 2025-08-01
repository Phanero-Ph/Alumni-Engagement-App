const fetch = require('node-fetch');

async function testSurveyCreation() {
  try {
    const response = await fetch('http://localhost:3002/api/surveys', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Test Survey',
        description: 'Test Description',
        questions: [
          {
            id: '1',
            text: 'Test Question',
            type: 'text',
            options: []
          }
        ],
        created_by: 1
      })
    });

    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', data);
  } catch (error) {
    console.error('Error:', error);
  }
}

testSurveyCreation(); 