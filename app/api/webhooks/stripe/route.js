import { NextResponse } from 'next/server'
import { stripe, handleWebhookEvent } from '@/lib/stripe'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { generateToken } from '@/lib/auth'

export async function POST(request) {
  try {
    // Check if Stripe is configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Stripe not configured' },
        { status: 503 }
      )
    }

    await connectDB()
    
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')
    
    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe signature' },
        { status: 400 }
      )
    }

    let event

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      )
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      )
    }

    // Handle the event
    await handleWebhookEvent(event)

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

// Handle checkout session completed
async function handleCheckoutCompleted(session) {
  try {
    const { userEmail, planId, firstName, lastName } = session.metadata
    
    // Find or create user
    let user = await User.findOne({ email: userEmail })
    
    if (!user) {
      // Create new user
      user = new User({
        firstName,
        lastName,
        email: userEmail,
        password: 'temp_password', // Will be updated after email verification
        subscription: {
          stripeCustomerId: session.customer,
          plan: planId,
          status: 'active',
          currentPeriodStart: new Date(session.subscription_details.current_period_start * 1000),
          currentPeriodEnd: new Date(session.subscription_details.current_period_end * 1000)
        }
      })
    } else {
      // Update existing user
      user.subscription = {
        stripeCustomerId: session.customer,
        stripeSubscriptionId: session.subscription,
        plan: planId,
        status: 'active',
        currentPeriodStart: new Date(session.subscription_details.current_period_start * 1000),
        currentPeriodEnd: new Date(session.subscription_details.current_period_end * 1000)
      }
    }
    
    await user.save()
    
    console.log('User subscription updated:', user.email)
  } catch (error) {
    console.error('Error handling checkout completed:', error)
  }
}

// Handle subscription created
async function handleSubscriptionCreated(subscription) {
  try {
    const user = await User.findOne({ 
      'subscription.stripeCustomerId': subscription.customer 
    })
    
    if (user) {
      user.subscription.stripeSubscriptionId = subscription.id
      user.subscription.status = subscription.status
      user.subscription.currentPeriodStart = new Date(subscription.current_period_start * 1000)
      user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000)
      
      await user.save()
    }
  } catch (error) {
    console.error('Error handling subscription created:', error)
  }
}

// Handle subscription updated
async function handleSubscriptionUpdated(subscription) {
  try {
    const user = await User.findOne({ 
      'subscription.stripeSubscriptionId': subscription.id 
    })
    
    if (user) {
      user.subscription.status = subscription.status
      user.subscription.currentPeriodStart = new Date(subscription.current_period_start * 1000)
      user.subscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000)
      user.subscription.cancelAtPeriodEnd = subscription.cancel_at_period_end
      
      await user.save()
    }
  } catch (error) {
    console.error('Error handling subscription updated:', error)
  }
}

// Handle subscription deleted
async function handleSubscriptionDeleted(subscription) {
  try {
    const user = await User.findOne({ 
      'subscription.stripeSubscriptionId': subscription.id 
    })
    
    if (user) {
      user.subscription.status = 'canceled'
      user.subscription.cancelAtPeriodEnd = false
      
      await user.save()
    }
  } catch (error) {
    console.error('Error handling subscription deleted:', error)
  }
}

// Handle payment succeeded
async function handlePaymentSucceeded(invoice) {
  try {
    const user = await User.findOne({ 
      'subscription.stripeCustomerId': invoice.customer 
    })
    
    if (user) {
      user.subscription.status = 'active'
      await user.save()
    }
  } catch (error) {
    console.error('Error handling payment succeeded:', error)
  }
}

// Handle payment failed
async function handlePaymentFailed(invoice) {
  try {
    const user = await User.findOne({ 
      'subscription.stripeCustomerId': invoice.customer 
    })
    
    if (user) {
      user.subscription.status = 'past_due'
      await user.save()
    }
  } catch (error) {
    console.error('Error handling payment failed:', error)
  }
}
