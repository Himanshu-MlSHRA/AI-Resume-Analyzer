import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

export default razorpay

// Razorpay configuration
export const RAZORPAY_CONFIG = {
  key: process.env.RAZORPAY_KEY_ID,
  currency: 'INR',
  name: 'Resume Builder Pro',
  description: 'Premium Resume Builder Subscription',
  image: '/placeholder-logo.png',
  theme: {
    color: '#2563eb'
  }
}
