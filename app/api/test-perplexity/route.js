import { NextResponse } from 'next/server'
import { PerplexityAPI } from '@/lib/perplexity'

export async function GET() {
  try {
    // Test API connection
    const connectionTest = await PerplexityAPI.testConnection()
    
    if (!connectionTest.success) {
      return NextResponse.json({
        status: 'error',
        message: connectionTest.error,
        configured: connectionTest.configured,
        details: connectionTest.details || null
      }, { status: 500 })
    }

    // Test a simple search if connection is successful
    const testQuery = "What are the top skills for software engineers in 2024?"
    const result = await PerplexityAPI.search(testQuery)

    return NextResponse.json({
      status: 'success',
      message: 'Perplexity API is working correctly',
      configured: true,
      model: connectionTest.model,
      connectionTest: connectionTest.response,
      testResult: result.substring(0, 200) + '...' // Truncate for response
    })

  } catch (error) {
    console.error('Perplexity test error:', error)
    return NextResponse.json({
      status: 'error',
      message: error.message,
      configured: PerplexityAPI.isAvailable()
    }, { status: 500 })
  }
}
