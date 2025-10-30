import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Resume from '@/models/Resume'

// Get a shared resume by token
export async function GET(request, { params }) {
  try {
    await connectDB()
    
    const { token } = params

    if (!token) {
      return NextResponse.json(
        { error: 'Share token is required' },
        { status: 400 }
      )
    }

    // Find resume by share token
    const resume = await Resume.findOne({ shareToken: token, isPublic: true })
    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found or link has expired' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      resume: resume.toJSON()
    })

  } catch (error) {
    console.error('Get shared resume error:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
