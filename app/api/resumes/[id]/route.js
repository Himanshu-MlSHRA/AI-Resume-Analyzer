import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Resume from '@/models/Resume'
import { verifyToken } from '@/lib/auth'

// Get a specific resume
export async function GET(request, { params }) {
  try {
    await connectDB()
    
    const { id } = params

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
    const resume = await Resume.findOne({ _id: id, userId: decoded.id })
    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      resume: resume.toJSON()
    })

  } catch (error) {
    console.error('Get resume error:', error)
    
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

// Update a specific resume
export async function PUT(request, { params }) {
  try {
    await connectDB()
    
    const { id } = params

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

    const updateData = await request.json()

    // Find and update resume
    const resume = await Resume.findOneAndUpdate(
      { _id: id, userId: decoded.id },
      { $set: updateData },
      { new: true, runValidators: true }
    )

    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Resume updated successfully',
      resume: resume.toJSON()
    })

  } catch (error) {
    console.error('Update resume error:', error)
    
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

// Delete a specific resume
export async function DELETE(request, { params }) {
  try {
    await connectDB()
    
    const { id } = params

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

    // Find and delete resume
    const resume = await Resume.findOneAndDelete({ _id: id, userId: decoded.id })

    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Resume deleted successfully'
    })

  } catch (error) {
    console.error('Delete resume error:', error)
    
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
