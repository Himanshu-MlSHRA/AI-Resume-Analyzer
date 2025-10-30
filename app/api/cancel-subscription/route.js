import { NextResponse } from 'next/server'
import { cancelSubscription } from '@/lib/stripe'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { verifyToken } from '@/lib/auth'

export async function POST(request) {
  try {
    await connectDB()
    
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)
    
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const user = await User.findById(decoded.userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    if (!user.subscription?.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 400 }
      )
    }

    // Cancel subscription in Stripe
    const canceledSubscription = await cancelSubscription(user.subscription.stripeSubscriptionId)

    // Update user subscription status
    user.subscription.status = canceledSubscription.status
    user.subscription.cancelAtPeriodEnd = canceledSubscription.cancel_at_period_end
    
    await user.save()

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled successfully',
      subscription: user.subscription
    })

  } catch (error) {
    console.error('Cancel subscription error:', error)
    return NextResponse.json(
      { error: 'Failed to cancel subscription' },
      { status: 500 }
    )
  }
}
