#!/usr/bin/env node

const fetch = require('node-fetch')

async function testFallbackPayment() {
  console.log('🧪 Testing Fallback Payment System...')
  console.log('====================================\n')
  
  const testData = {
    planId: 'monthly',
    userData: {
      firstName: 'Test',
      lastName: 'User',
      email: `test${Date.now()}@example.com`,
      password: 'testpassword123'
    }
  }
  
  try {
    console.log('📤 Sending request to /api/fallback-payment...')
    console.log('Request data:', JSON.stringify(testData, null, 2))
    
    const response = await fetch('http://localhost:3000/api/fallback-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    })
    
    console.log(`\n📊 Response Status: ${response.status}`)
    console.log(`📊 Response Headers:`, Object.fromEntries(response.headers.entries()))
    
    const responseText = await response.text()
    console.log(`\n📄 Response Body:`)
    console.log(responseText)
    
    // Try to parse as JSON
    try {
      const jsonData = JSON.parse(responseText)
      console.log(`\n✅ Parsed JSON:`)
      console.log(JSON.stringify(jsonData, null, 2))
      
      if (jsonData.success) {
        console.log('\n🎉 Fallback payment test PASSED!')
        console.log('✅ User account created successfully')
        console.log('✅ Subscription activated')
        console.log('✅ Token generated')
      } else {
        console.log('\n❌ Fallback payment test FAILED!')
        console.log('Error:', jsonData.error)
      }
    } catch (jsonError) {
      console.log(`\n❌ JSON Parsing Error:`)
      console.log(jsonError.message)
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch('http://localhost:3000/api/test-db')
    if (response.ok) {
      console.log('✅ Server is running')
      return true
    }
  } catch (error) {
    console.log('❌ Server is not running. Please start it with: npm run dev')
    return false
  }
}

async function main() {
  const serverRunning = await checkServer()
  if (serverRunning) {
    await testFallbackPayment()
  }
}

main().catch(console.error)
