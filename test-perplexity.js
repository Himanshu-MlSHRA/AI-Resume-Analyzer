// Test Perplexity API directly
require('dotenv').config({ path: '.env.local' });

async function testPerplexityAPI() {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  console.log('API Key:', apiKey ? 'Found' : 'Not found');
  
  if (!apiKey) {
    console.error('No API key found');
    return;
  }

  try {
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k-online',
        messages: [
          {
            role: 'user',
            content: 'Hello, can you help me enhance this text: "hello i m a web developer"'
          }
        ],
        max_tokens: 100,
        temperature: 0.7
      }),
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
    } else {
      const data = await response.json();
      console.log('Success response:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('Request error:', error);
  }
}

testPerplexityAPI();
