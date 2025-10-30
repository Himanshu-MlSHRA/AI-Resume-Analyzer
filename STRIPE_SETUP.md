# Stripe Payment Setup Guide

This guide will help you set up Stripe payments for your Resume Builder application with Indian Rupee (INR) support.

## 1. Create Stripe Account

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Sign up for a new account or log in
3. Complete the account verification process
4. Switch to **Test Mode** for development

## 2. Get API Keys

1. In your Stripe Dashboard, go to **Developers > API Keys**
2. Copy your **Publishable Key** (starts with `pk_test_`)
3. Copy your **Secret Key** (starts with `sk_test_`)
4. Add these to your `.env.local` file:

```env
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
```

## 3. Create Products and Prices

### Weekly Plan (₹199)
1. Go to **Products** in Stripe Dashboard
2. Click **Add Product**
3. Name: "Weekly Plan"
4. Description: "Perfect for short-term projects"
5. Pricing Model: **Recurring**
6. Price: ₹199
7. Billing Period: **Weekly**
8. Copy the Price ID (starts with `price_`)

### Monthly Plan (₹599)
1. Create another product
2. Name: "Monthly Plan"
3. Description: "Most popular choice for job seekers"
4. Price: ₹599
5. Billing Period: **Monthly**
6. Copy the Price ID

### Yearly Plan (₹4999)
1. Create another product
2. Name: "Yearly Plan"
3. Description: "Best value for long-term career growth"
4. Price: ₹4999
5. Billing Period: **Yearly**
6. Copy the Price ID

## 4. Add Price IDs to Environment

Add the Price IDs to your `.env.local` file:

```env
STRIPE_WEEKLY_PRICE_ID=price_your_weekly_price_id_here
STRIPE_MONTHLY_PRICE_ID=price_your_monthly_price_id_here
STRIPE_YEARLY_PRICE_ID=price_your_yearly_price_id_here
```

## 5. Set Up Webhooks

1. Go to **Developers > Webhooks** in Stripe Dashboard
2. Click **Add Endpoint**
3. Endpoint URL: `https://yourdomain.com/api/webhooks/stripe`
4. Select these events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the **Webhook Secret** (starts with `whsec_`)
6. Add to your `.env.local`:

```env
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## 6. Configure for Indian Market

### Enable Indian Payment Methods
1. Go to **Settings > Payment Methods**
2. Enable **Cards** (Visa, Mastercard, RuPay)
3. Enable **UPI** (if available)
4. Enable **Net Banking** (if available)

### Set Up Tax Calculation
1. Go to **Settings > Tax**
2. Enable **Automatic tax calculation**
3. Add India as a tax region
4. Configure tax rates for different states

## 7. Test the Integration

### Test Cards for India
Use these test card numbers:

- **Success**: `4242424242424242`
- **Decline**: `4000000000000002`
- **Requires Authentication**: `4000002500003155`

### Test the Flow
1. Start your development server: `npm run dev`
2. Go to `/auth/signup`
3. Fill in the form and select a plan
4. Use test card: `4242424242424242`
5. Use any future expiry date and any 3-digit CVC
6. Complete the payment

## 8. Production Setup

### Switch to Live Mode
1. Complete Stripe account verification
2. Switch to **Live Mode** in Stripe Dashboard
3. Get live API keys and update your environment
4. Update webhook endpoints to production URLs
5. Test with real payment methods

### Security Considerations
- Never expose secret keys in client-side code
- Use HTTPS in production
- Validate webhook signatures
- Implement proper error handling
- Set up monitoring and alerts

## 9. Troubleshooting

### Common Issues

**Webhook not receiving events:**
- Check webhook URL is accessible
- Verify webhook secret is correct
- Check Stripe Dashboard for failed webhook attempts

**Payment failing:**
- Verify API keys are correct
- Check if test cards are being used in live mode
- Ensure Indian payment methods are enabled

**Subscription not updating:**
- Check webhook events are being processed
- Verify database connection
- Check user model subscription fields

### Support
- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Support](https://support.stripe.com/)
- [Indian Payment Methods](https://stripe.com/docs/payments/payment-methods/in)

## 10. Environment Variables Summary

```env
# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Stripe Price IDs
STRIPE_WEEKLY_PRICE_ID=price_your_weekly_price_id_here
STRIPE_MONTHLY_PRICE_ID=price_your_monthly_price_id_here
STRIPE_YEARLY_PRICE_ID=price_your_yearly_price_id_here

# App Configuration
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/resume-builder
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

Your subscription-based resume builder is now ready! Users will need to pay to sign up and access premium features. 🎉
