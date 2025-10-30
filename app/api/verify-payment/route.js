import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { generateToken } from '@/lib/auth'
import crypto from 'crypto'
import { SUBSCRIPTION_PLANS } from '@/lib/subscription-plans'
import { stripe } from '@/lib/stripe'

export async function POST(request) {
  try {
    await connectDB()
    
    const requestData = await request.json()
    
    // Handle different payment types
    if (requestData.sessionId) {
      // Stripe payment verification
      return await handleStripePayment(requestData)
    } else if (requestData.razorpay_order_id) {
      // Razorpay payment verification
      return await handleRazorpayPayment(requestData)
    } else {
      return NextResponse.json(
        { error: 'Invalid payment data' },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { error: 'Payment verification failed' },
      { status: 500 }
    )
  }
}

async function handleStripePayment({ sessionId }) {
  try {
    console.log('Verifying Stripe payment:', sessionId)

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['customer', 'subscription']
    })

    if (!session || session.payment_status !== 'paid') {
      return NextResponse.json(
        { error: 'Payment not completed' },
        { status: 400 }
      )
    }

    // Extract user data from session metadata
    const userEmail = session.customer_details?.email
    const firstName = session.metadata?.firstName
    const lastName = session.metadata?.lastName
    const planId = session.metadata?.planId

    if (!userEmail || !firstName || !lastName || !planId) {
      return NextResponse.json(
        { error: 'Missing user information' },
        { status: 400 }
      )
    }

    // Check if user already exists
    let user = await User.findOne({ email: userEmail.toLowerCase() })
    
    if (user) {
      // Update existing user's subscription
      user.subscription = {
        plan: planId,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: getSubscriptionEndDate(planId),
        stripeCustomerId: session.customer,
        stripeSubscriptionId: session.subscription
      }
      await user.save()
    } else {
      // Create new user account
      user = new User({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: userEmail.toLowerCase().trim(),
        password: crypto.randomBytes(16).toString('hex'), // Generate random password
        subscription: {
          plan: planId,
          status: 'active',
          currentPeriodStart: new Date(),
          currentPeriodEnd: getSubscriptionEndDate(planId),
          stripeCustomerId: session.customer,
          stripeSubscriptionId: session.subscription
        }
      })

      // Save user (password will be hashed by pre-save middleware)
      await user.save()
    }

    // Generate JWT token
    const token = generateToken({ 
      id: user._id, 
      email: user.email, 
      firstName: user.firstName, 
      lastName: user.lastName 
    })

    console.log('Stripe payment verified and user created/updated:', user.email)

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
      paymentId: session.payment_intent,
      sessionId: sessionId
    })

  } catch (error) {
    console.error('Stripe payment verification error:', error)
    return NextResponse.json(
      { error: 'Stripe payment verification failed' },
      { status: 500 }
    )
  }
}

async function handleRazorpayPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature, orderData }) {
  try {
    console.log('Verifying Razorpay payment:', { razorpay_order_id, razorpay_payment_id })

    // Verify the payment signature
    const body = razorpay_order_id + "|" + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      )
    }

    // Create user account
    const user = new User({
      firstName: orderData.userData.firstName,
      lastName: orderData.userData.lastName,
      email: orderData.userData.email,
      password: orderData.userData.password,
      subscription: {
        plan: orderData.planId,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: getSubscriptionEndDate(orderData.planId),
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id
      }
    })

    // Save user (password will be hashed by pre-save middleware)
    await user.save()

    // Generate JWT token
    const token = generateToken({ 
      id: user._id, 
      email: user.email, 
      firstName: user.firstName, 
      lastName: user.lastName 
    })

    console.log('Razorpay payment verified and user created:', user.email)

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
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id
    })

  } catch (error) {
    console.error('Razorpay payment verification error:', error)
    return NextResponse.json(
      { error: 'Razorpay payment verification failed' },
      { status: 500 }
    )
  }
}

function getSubscriptionEndDate(planId) {
  const now = new Date()
  const plan = SUBSCRIPTION_PLANS[planId]
  
  if (planId === 'weekly') {
    return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  } else if (planId === 'monthly') {
    return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  } else if (planId === 'yearly') {
    return new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)
  }
  
  return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // Default to monthly
}