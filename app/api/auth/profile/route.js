import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { authenticateToken } from '@/lib/auth'

export async function GET(request) {
  try {
    await connectDB()
    
    // Extract user from token (this would be set by middleware)
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Access token required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const { verifyToken } = await import('@/lib/auth')
    const decoded = verifyToken(token)

    // Find user
    const user = await User.findById(decoded.id)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      user: user.toJSON()
    })

  } catch (error) {
    console.error('Profile fetch error:', error)
    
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

export async function PUT(request) {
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
    const { verifyToken } = await import('@/lib/auth')
    const decoded = verifyToken(token)

    const { firstName, lastName, preferences } = await request.json()

    // Find and update user
    const user = await User.findById(decoded.id)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Update allowed fields
    if (firstName) user.firstName = firstName.trim()
    if (lastName) user.lastName = lastName.trim()
    if (preferences) {
      user.preferences = { ...user.preferences, ...preferences }
    }

    await user.save()

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    })

  } catch (error) {
    console.error('Profile update error:', error)
    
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
