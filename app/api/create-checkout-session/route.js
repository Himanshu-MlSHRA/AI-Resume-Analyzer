import { NextResponse } from 'next/server'
import { createCheckoutSession, createStripeCustomer } from '@/lib/stripe'
import { getStripePriceId } from '@/lib/subscription-plans'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export async function POST(request) {
  try {
    await connectDB()
    
    const { userData, planId } = await request.json()

    // Validate required fields
    if (!userData.email || !userData.password || !userData.firstName || !userData.lastName) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    if (!planId || !['weekly', 'monthly', 'yearly'].includes(planId)) {
      return NextResponse.json(
        { error: 'Valid subscription plan is required' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email.toLowerCase() })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Get Stripe price ID
    const priceId = getStripePriceId(planId)
    if (!priceId) {
      return NextResponse.json(
        { error: 'Invalid subscription plan' },
        { status: 400 }
      )
    }

    // Create Stripe customer
    const customer = await createStripeCustomer(
      userData.email.toLowerCase(),
      `${userData.firstName} ${userData.lastName}`
    )

    // Create checkout session
    const session = await createCheckoutSession(
      customer.id,
      priceId,
      `${process.env.NEXTAUTH_URL}/auth/success?session_id={CHECKOUT_SESSION_ID}`,
      `${process.env.NEXTAUTH_URL}/auth/cancel`,
      {
        userEmail: userData.email.toLowerCase(),
        planId: planId,
        firstName: userData.firstName,
        lastName: userData.lastName
      }
    )

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
      message: 'Checkout session created successfully'
    })

  } catch (error) {
    console.error('Payment processing error:', error)
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    )
  }
}
