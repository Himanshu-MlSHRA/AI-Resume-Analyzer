// Subscription plans configuration for Indian market
export const SUBSCRIPTION_PLANS = {
  weekly: {
    id: 'weekly',
    name: 'Weekly Plan',
    description: 'Perfect for short-term projects',
    price: 199, // ₹199
    currency: 'inr',
    interval: 'week',
    intervalCount: 1,
    features: [
      'Unlimited resume creation',
      'AI-powered analysis',
      'Job matching',
      'Career insights',
      'Basic templates',
      'Email support'
    ],
    popular: false,
    savings: null
  },
  monthly: {
    id: 'monthly',
    name: 'Monthly Plan',
    description: 'Most popular choice for job seekers',
    price: 599, // ₹599
    currency: 'inr',
    interval: 'month',
    intervalCount: 1,
    features: [
      'Everything in Weekly',
      'Premium templates',
      'Advanced AI analysis',
      'Priority support',
      'Resume downloads',
      'Career coaching tips'
    ],
    popular: true,
    savings: '25%'
  },
  yearly: {
    id: 'yearly',
    name: 'Yearly Plan',
    description: 'Best value for long-term career growth',
    price: 4999, // ₹4999
    currency: 'inr',
    interval: 'year',
    intervalCount: 1,
    features: [
      'Everything in Monthly',
      'All premium features',
      'Unlimited downloads',
      'Priority AI analysis',
      'Personal career advisor',
      '24/7 support',
      'Advanced analytics'
    ],
    popular: false,
    savings: '30%'
  }
}

// Calculate savings for yearly plan
export function calculateSavings(planId) {
  const plan = SUBSCRIPTION_PLANS[planId]
  if (!plan) return null
  
  if (planId === 'yearly') {
    const monthlyPrice = SUBSCRIPTION_PLANS.monthly.price * 12
    const savings = monthlyPrice - plan.price
    const percentage = Math.round((savings / monthlyPrice) * 100)
    return { amount: savings, percentage }
  }
  
  return null
}

// Get plan by ID
export function getPlanById(planId) {
  return SUBSCRIPTION_PLANS[planId] || null
}

// Get all plans
export function getAllPlans() {
  return Object.values(SUBSCRIPTION_PLANS)
}

// Format price for display
export function formatPrice(amount, currency = 'inr') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

// Get Stripe price ID (you'll need to create these in Stripe Dashboard)
export function getStripePriceId(planId) {
  const priceIds = {
    weekly: process.env.STRIPE_WEEKLY_PRICE_ID,
    monthly: process.env.STRIPE_MONTHLY_PRICE_ID,
    yearly: process.env.STRIPE_YEARLY_PRICE_ID
  }
  return priceIds[planId]
}
