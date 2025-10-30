import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Resume from '@/models/Resume'
import { verifyToken } from '@/lib/auth'
import PDFGenerator from '@/lib/pdf-generator'

// Generate PDF for a specific resume
export async function POST(request) {
  try {
    await connectDB()
    
    const { resumeId, theme } = await request.json()
    
    if (!resumeId) {
      return NextResponse.json(
        { error: 'Resume ID is required' },
        { status: 400 }
      )
    }

    // Extract user from token
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Access token required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)

    // Find resume
    const resume = await Resume.findOne({ _id: resumeId, userId: decoded.id })
    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    // Note: PDF generation is now handled client-side
    // This endpoint is kept for backward compatibility but should not be used
    return NextResponse.json(
      { error: 'PDF generation is now handled client-side. Please use the client-side PDF generator.' },
      { status: 400 }
    )

  } catch (error) {
    console.error('PDF generation error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}
