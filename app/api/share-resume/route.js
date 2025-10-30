import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Resume from '@/models/Resume'
import { verifyToken } from '@/lib/auth'
import crypto from 'crypto'

// Generate a public share link for a resume
export async function POST(request) {
  try {
    await connectDB()
    
    const { resumeId } = await request.json()
    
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

    // Generate a unique share token
    let shareToken
    let attempts = 0
    const maxAttempts = 5
    
    do {
      shareToken = crypto.randomBytes(32).toString('hex')
      attempts++
      
      // Check if token already exists
      const existingResume = await Resume.findOne({ shareToken })
      if (!existingResume) break
      
      if (attempts >= maxAttempts) {
        throw new Error('Failed to generate unique share token')
      }
    } while (true)
    
    // Update resume with share token and make it public
    resume.shareToken = shareToken
    resume.isPublic = true
    await resume.save()

    // Generate share URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const shareUrl = `${baseUrl}/shared/${shareToken}`

    return NextResponse.json({
      shareUrl,
      shareToken,
      message: 'Resume shared successfully'
    })

  } catch (error) {
    console.error('Share resume error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to share resume' },
      { status: 500 }
    )
  }
}

// Revoke a share link
export async function DELETE(request) {
  try {
    await connectDB()
    
    const { resumeId } = await request.json()
    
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

    // Find resume and revoke sharing
    const resume = await Resume.findOne({ _id: resumeId, userId: decoded.id })
    if (!resume) {
      return NextResponse.json(
        { error: 'Resume not found' },
        { status: 404 }
      )
    }

    // Remove share token and make private
    resume.shareToken = undefined
    resume.isPublic = false
    await resume.save()

    return NextResponse.json({
      message: 'Share link revoked successfully'
    })

  } catch (error) {
    console.error('Revoke share error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to revoke share link' },
      { status: 500 }
    )
  }
}
