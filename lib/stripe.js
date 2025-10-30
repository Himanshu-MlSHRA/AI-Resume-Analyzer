import Stripe from 'stripe'

// Initialize Stripe with your secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
})

// Create Stripe customer
export async function createStripeCustomer(email, name) {
  try {
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: {
        source: 'resume-builder'
      }
    })
    return customer
  } catch (error) {
    console.error('Error creating Stripe customer:', error)
    throw new Error('Failed to create customer')
  }
}

// Create checkout session
export async function createCheckoutSession(customerId, priceId, successUrl, cancelUrl, metadata = {}) {
  try {
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        ...metadata,
        source: 'resume-builder'
      },
      subscription_data: {
        metadata: {
          ...metadata,
          source: 'resume-builder'
        }
      },
      // Enable automatic tax calculation for India
      automatic_tax: {
        enabled: true,
      },
      // Configure for Indian market
      payment_method_options: {
        card: {
          request_three_d_secure: 'automatic',
        },
      },
    })
    return session
  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw new Error('Failed to create checkout session')
  }
}

// Retrieve subscription
export async function getSubscription(subscriptionId) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    return subscription
  } catch (error) {
    console.error('Error retrieving subscription:', error)
    throw new Error('Failed to retrieve subscription')
  }
}

// Cancel subscription
export async function cancelSubscription(subscriptionId) {
  try {
    const subscription = await stripe.subscriptions.cancel(subscriptionId)
    return subscription
  } catch (error) {
    console.error('Error canceling subscription:', error)
    throw new Error('Failed to cancel subscription')
  }
}

// Update subscription
export async function updateSubscription(subscriptionId, newPriceId) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    
    const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
      items: [
        {
          id: subscription.items.data[0].id,
          price: newPriceId,
        },
      ],
      proration_behavior: 'create_prorations',
    })
    
    return updatedSubscription
  } catch (error) {
    console.error('Error updating subscription:', error)
    throw new Error('Failed to update subscription')
  }
}

// Handle webhook events
export async function handleWebhookEvent(event) {
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        return await handleCheckoutCompleted(event.data.object)
      case 'customer.subscription.created':
        return await handleSubscriptionCreated(event.data.object)
      case 'customer.subscription.updated':
        return await handleSubscriptionUpdated(event.data.object)
      case 'customer.subscription.deleted':
        return await handleSubscriptionDeleted(event.data.object)
      case 'invoice.payment_succeeded':
        return await handlePaymentSucceeded(event.data.object)
      case 'invoice.payment_failed':
        return await handlePaymentFailed(event.data.object)
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
  } catch (error) {
    console.error('Error handling webhook event:', error)
    throw error
  }
}

// Webhook event handlers
async function handleCheckoutCompleted(session) {
  console.log('Checkout completed:', session.id)
  // Update user subscription status
  // This will be implemented in the API route
}

async function handleSubscriptionCreated(subscription) {
  console.log('Subscription created:', subscription.id)
  // Update user subscription status
}

async function handleSubscriptionUpdated(subscription) {
  console.log('Subscription updated:', subscription.id)
  // Update user subscription status
}

async function handleSubscriptionDeleted(subscription) {
  console.log('Subscription deleted:', subscription.id)
  // Update user subscription status
}

async function handlePaymentSucceeded(invoice) {
  console.log('Payment succeeded:', invoice.id)
  // Update user subscription status
}

async function handlePaymentFailed(invoice) {
  console.log('Payment failed:', invoice.id)
  // Handle failed payment
}
