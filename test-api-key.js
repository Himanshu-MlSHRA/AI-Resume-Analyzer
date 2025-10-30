// Test script to verify API key loading
require('dotenv').config({ path: '.env.local' });

console.log('Testing API key loading...');
console.log('PERPLEXITY_API_KEY:', process.env.PERPLEXITY_API_KEY ? 'Found' : 'Not found');
console.log('API Key length:', process.env.PERPLEXITY_API_KEY ? process.env.PERPLEXITY_API_KEY.length : 0);
console.log('API Key starts with pplx:', process.env.PERPLEXITY_API_KEY ? process.env.PERPLEXITY_API_KEY.startsWith('pplx-') : false);
