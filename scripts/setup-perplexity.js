/**
 * Setup Perplexity API Configuration
 * This script helps configure the Perplexity API key
 */
const fs = require('fs')
const path = require('path')

const envPath = path.join(process.cwd(), '.env.local')
const envTemplatePath = path.join(process.cwd(), 'env.template')

console.log('🔧 Setting up Perplexity API configuration...\n')

// Check if .env.local exists
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file from template...')
  
  if (fs.existsSync(envTemplatePath)) {
    const template = fs.readFileSync(envTemplatePath, 'utf8')
    fs.writeFileSync(envPath, template)
    console.log('✅ .env.local created successfully!')
  } else {
    console.log('❌ env.template not found. Please create .env.local manually.')
    process.exit(1)
  }
}

// Read current .env.local
let envContent = fs.readFileSync(envPath, 'utf8')

// Check if Perplexity API key is already configured
if (envContent.includes('PERPLEXITY_API_KEY=pplx-')) {
  console.log('✅ Perplexity API key is already configured!')
  console.log('🔑 Current key:', envContent.match(/PERPLEXITY_API_KEY=(.+)/)?.[1]?.substring(0, 10) + '...')
} else {
  console.log('🔑 Perplexity API key not found in .env.local')
  console.log('\n📋 To configure Perplexity API:')
  console.log('1. Get your API key from: https://www.perplexity.ai/settings/api')
  console.log('2. Add this line to your .env.local file:')
  console.log('   PERPLEXITY_API_KEY=pplx-your-api-key-here')
  console.log('\n💡 Example:')
}

console.log('\n🚀 Perplexity integration features:')
console.log('   • Real-time research for weak resume points')
console.log('   • Industry trend analysis')
console.log('   • Enhanced suggestions with current data')
console.log('   • Industry-specific keywords and metrics')

console.log('\n✨ Once configured, users can:')
console.log('   • Enter weak resume points for AI enhancement')
console.log('   • Research industry trends and best practices')
console.log('   • Get real-time, data-driven suggestions')
console.log('   • Access current market insights')

console.log('\n🎯 Ready to enhance resume analysis with real-time research!')
