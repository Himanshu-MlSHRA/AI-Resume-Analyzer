import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-plans'
import jwt from 'jsonwebtoken'

export async function POST(request) {
  try {
    await connectDB()
    
    const { planId, userData } = await request.json()
    
    console.log('Processing fallback payment for:', { planId, userData })

    // Validate required fields
    if (!planId || !userData) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate plan
    const plan = SUBSCRIPTION_PLANS[planId]
    if (!plan) {
      return NextResponse.json(
        { error: 'Invalid subscription plan' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email })
    if (existingUser) {
      // Update existing user's subscription
      existingUser.subscription = {
        plan: planId,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: getSubscriptionEndDate(planId),
        paymentMethod: 'fallback',
        fallbackPayment: true
      }
      await existingUser.save()

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: existingUser._id, 
          email: existingUser.email, 
          firstName: existingUser.firstName, 
          lastName: existingUser.lastName 
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '7d' }
      )

      return NextResponse.json({
        success: true,
        user: {
          _id: existingUser._id,
          firstName: existingUser.firstName,
          lastName: existingUser.lastName,
          email: existingUser.email,
          fullName: existingUser.fullName,
          createdAt: existingUser.createdAt,
          isEmailVerified: existingUser.isEmailVerified,
          subscription: existingUser.subscription
        },
        token: token,
        paymentId: `fallback_${Date.now()}`,
        orderId: `fallback_order_${Date.now()}`
      })
    }

    // Create new user account
    const user = new User({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      password: userData.password,
      subscription: {
        plan: planId,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: getSubscriptionEndDate(planId),
        paymentMethod: 'fallback',
        fallbackPayment: true
      }
    })

    // Save user (password will be hashed by pre-save middleware)
    await user.save()

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email, 
        firstName: user.firstName, 
        lastName: user.lastName 
      },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    )

    console.log('Fallback payment successful, user created:', user.email)

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        fullName: user.fullName,
        createdAt: user.createdAt,
        isEmailVerified: user.isEmailVerified,
        subscription: user.subscription
      },
      token: token,
      paymentId: `fallback_${Date.now()}`,
      orderId: `fallback_order_${Date.now()}`
    })

  } catch (error) {
    console.error('Error processing fallback payment:', error)
    return NextResponse.json(
      { 
        error: 'Failed to process fallback payment',
        details: error.message
      },
      { status: 500 }
    )
  }
}

function getSubscriptionEndDate(planId) {
  const now = new Date()
  switch (planId) {
    case 'weekly':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    case 'monthly':
      return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    case 'yearly':
      return new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)
    default:
      return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  }
}
