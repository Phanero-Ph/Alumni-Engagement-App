const fetch = require('node-fetch');

async function testSSE() {
    try {
        console.log('Testing SSE endpoint...');
        
        const response = await fetch('http://localhost:3001/api/elections/2/vote-updates', {
            headers: {
                'Authorization': 'Bearer test-token',
                'Accept': 'text/event-stream',
                'Cache-Control': 'no-cache'
            }
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Error:', errorText);
            return;
        }

        const reader = response.body;
        
        reader.on('data', (chunk) => {
            console.log('Received chunk:', chunk.toString());
        });

        reader.on('end', () => {
            console.log('Stream ended');
        });

        reader.on('error', (error) => {
            console.error('Stream error:', error);
        });

    } catch (error) {
        console.error('Test error:', error);
    }
}

testSSE(); 