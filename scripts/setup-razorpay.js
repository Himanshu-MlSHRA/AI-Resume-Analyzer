#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const readline = require('readline')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(query) {
  return new Promise(resolve => rl.question(query, resolve))
}

async function setupRazorpay() {
  console.log('🔧 Razorpay Payment Gateway Setup')
  console.log('================================\n')
  
  console.log('To get your Razorpay credentials:')
  console.log('1. Go to https://dashboard.razorpay.com/')
  console.log('2. Sign up or log in to your account')
  console.log('3. Go to Settings > API Keys')
  console.log('4. Generate API Keys (Test mode for development)\n')
  
  const keyId = await question('Enter your Razorpay Key ID (rzp_test_...): ')
  const keySecret = await question('Enter your Razorpay Key Secret: ')
  
  if (!keyId || !keySecret) {
    console.log('❌ Both Key ID and Key Secret are required!')
    rl.close()
    return
  }
  
  // Read current .env.local file
  const envPath = path.join(process.cwd(), '.env.local')
  let envContent = ''
  
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8')
  }
  
  // Update or add Razorpay variables
  const lines = envContent.split('\n')
  const updatedLines = []
  let razorpayKeyIdFound = false
  let razorpayKeySecretFound = false
  let publicRazorpayKeyIdFound = false
  
  for (const line of lines) {
    if (line.startsWith('RAZORPAY_KEY_ID=')) {
      updatedLines.push(`RAZORPAY_KEY_ID=${keyId}`)
      razorpayKeyIdFound = true
    } else if (line.startsWith('RAZORPAY_KEY_SECRET=')) {
      updatedLines.push(`RAZORPAY_KEY_SECRET=${keySecret}`)
      razorpayKeySecretFound = true
    } else if (line.startsWith('NEXT_PUBLIC_RAZORPAY_KEY_ID=')) {
      updatedLines.push(`NEXT_PUBLIC_RAZORPAY_KEY_ID=${keyId}`)
      publicRazorpayKeyIdFound = true
    } else {
      updatedLines.push(line)
    }
  }
  
  // Add missing variables
  if (!razorpayKeyIdFound) {
    updatedLines.push(`RAZORPAY_KEY_ID=${keyId}`)
  }
  if (!razorpayKeySecretFound) {
    updatedLines.push(`RAZORPAY_KEY_SECRET=${keySecret}`)
  }
  if (!publicRazorpayKeyIdFound) {
    updatedLines.push(`NEXT_PUBLIC_RAZORPAY_KEY_ID=${keyId}`)
  }
  
  // Write updated content
  fs.writeFileSync(envPath, updatedLines.join('\n'))
  
  console.log('\n✅ Razorpay configuration updated successfully!')
  console.log('📁 Updated .env.local file')
  console.log('\n🚀 You can now test the payment functionality!')
  console.log('\nNote: Make sure to restart your development server after updating environment variables.')
  
  rl.close()
}

setupRazorpay().catch(console.error)
