import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Resume from '@/models/Resume'
import { verifyToken } from '@/lib/auth'

// Get user's default resume
export async function GET(request) {
  try {
    await connectDB()
    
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

    // Find user's default resume
    const resume = await Resume.findDefaultByUserId(decoded.id)

    if (!resume) {
      return NextResponse.json(
        { error: 'No default resume found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      resume: resume.toJSON()
    })

  } catch (error) {
    console.error('Get default resume error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Set a resume as default
export async function POST(request) {
  try {
    await connectDB()
    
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

    const { resumeId } = await request.json()

    if (!resumeId) {
      return NextResponse.json(
        { error: 'Resume ID is required' },
        { status: 400 }
      )
    }

    // Start a transaction to ensure only one default resume
    const session = await Resume.startSession()
    
    try {
      await session.withTransaction(async () => {
        // Remove default flag from all user's resumes
        await Resume.updateMany(
          { userId: decoded.id },
          { $set: { isDefault: false } },
          { session }
        )

        // Set the specified resume as default
        const resume = await Resume.findOneAndUpdate(
          { _id: resumeId, userId: decoded.id },
          { $set: { isDefault: true } },
          { new: true, session }
        )

        if (!resume) {
          throw new Error('Resume not found')
        }
      })

      return NextResponse.json({
        message: 'Default resume updated successfully'
      })

    } finally {
      await session.endSession()
    }

  } catch (error) {
    console.error('Set default resume error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    if (error.message === 'Resume not found') {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
