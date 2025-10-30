import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import razorpay from '@/lib/razorpay'
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-plans'

export async function POST(request) {
  try {
    // Check if Razorpay environment variables are configured
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error('Razorpay environment variables not configured')
      return NextResponse.json(
        { 
          error: 'Payment gateway not configured. Please contact support.',
          code: 'PAYMENT_GATEWAY_NOT_CONFIGURED'
        },
        { status: 500 }
      )
    }

    await connectDB()
    
    const { planId, userData, amount, currency } = await request.json()
    
    console.log('Creating Razorpay order for:', { planId, amount, currency })

    // Validate required fields
    if (!planId || !userData || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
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

    // Create Razorpay order
    const orderOptions = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency: currency || 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        planId: planId,
        userEmail: userData.email,
        planName: plan.name
      }
    }

    const order = await razorpay.orders.create(orderOptions)
    
    console.log('Razorpay order created:', order.id)

    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      planId: planId,
      userData: userData
    })

  } catch (error) {
    console.error('Error creating Razorpay order:', error)
    
    // Handle specific Razorpay errors
    if (error.error) {
      return NextResponse.json(
        { 
          error: error.error.description || 'Payment gateway error',
          code: error.error.code || 'RAZORPAY_ERROR'
        },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to create payment order',
        code: 'UNKNOWN_ERROR'
      },
      { status: 500 }
    )
  }
}
