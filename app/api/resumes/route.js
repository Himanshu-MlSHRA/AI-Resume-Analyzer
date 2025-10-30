import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Resume from '@/models/Resume'
import { verifyToken } from '@/lib/auth'

// Get all resumes for a user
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

    // Get user's resumes
    const resumes = await Resume.find({ userId: decoded.id }).sort({ createdAt: -1 })

    return NextResponse.json({
      resumes: resumes.map(resume => resume.toJSON())
    })

  } catch (error) {
    console.error('Get resumes error:', error)
    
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

// Create a new resume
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

    const resumeData = await request.json()

    // Validate required fields
    if (!resumeData.personal || !resumeData.personal.firstName || !resumeData.personal.lastName || !resumeData.personal.email) {
      return NextResponse.json(
        { error: 'Personal information (firstName, lastName, email) is required' },
        { status: 400 }
      )
    }

    // Validate theme
    const validThemes = ['classic', 'creative', 'minimal', 'modern', 'executive', 'academic', 'startup']
    if (resumeData.theme && !validThemes.includes(resumeData.theme)) {
      return NextResponse.json(
        { error: 'Invalid theme. Must be one of: ' + validThemes.join(', ') },
        { status: 400 }
      )
    }

    // Create new resume (defaults to status 'draft' unless provided and valid)
    const resume = new Resume({
      userId: decoded.id,
      ...resumeData
    })

    await resume.save()

    return NextResponse.json({
      message: 'Resume created successfully',
      resume: resume.toJSON()
    }, { status: 201 })

  } catch (error) {
    console.error('Create resume error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
