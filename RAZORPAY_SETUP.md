# Razorpay Payment Gateway Setup

This guide will help you set up Razorpay payment gateway for the Resume Builder application.

## Prerequisites

1. A Razorpay account (free to create)
2. Node.js and npm installed
3. The Resume Builder application running

## Step 1: Create Razorpay Account

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up for a new account or log in if you already have one
3. Complete the account verification process

## Step 2: Get API Keys

1. In the Razorpay dashboard, go to **Settings** → **API Keys**
2. Click on **Generate API Keys** (Test mode for development)
3. Copy the **Key ID** and **Key Secret**

## Step 3: Configure Environment Variables

### Option A: Using the Setup Script (Recommended)

Run the automated setup script:

```bash
npm run setup-razorpay
```

Follow the prompts to enter your Razorpay credentials.

### Option B: Manual Configuration

1. Open the `.env.local` file in your project root
2. Add or update the following variables:

```env
# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_key_secret_here
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id_here
```

## Step 4: Restart Development Server

After updating the environment variables, restart your development server:

```bash
npm run dev
```

## Step 5: Test Payment Flow

1. Navigate to the signup page
2. Fill in your details and select a subscription plan
3. Click on "Pay Securely" to test the payment flow
4. Use Razorpay's test card numbers for testing

### Test Card Numbers

- **Success**: 4111 1111 1111 1111
- **Failure**: 4000 0000 0000 0002
- **CVV**: Any 3 digits
- **Expiry**: Any future date

## Troubleshooting

### Common Issues

1. **"Payment gateway not configured" error**
   - Ensure all Razorpay environment variables are set correctly
   - Restart your development server after updating environment variables

2. **"Unexpected token '<'" JSON parsing error**
   - This usually indicates the server is returning HTML instead of JSON
   - Check that your environment variables are properly configured
   - Ensure the Razorpay API keys are valid

3. **"Failed to create payment order" error**
   - Verify your Razorpay API keys are correct
   - Check that your Razorpay account is active
   - Ensure you're using test keys for development

### Debug Steps

1. Check the browser console for detailed error messages
2. Check the server console for API errors
3. Verify environment variables are loaded correctly
4. Test with Razorpay's test credentials

## Production Setup

For production deployment:

1. Switch to **Live mode** in Razorpay dashboard
2. Generate **Live API Keys**
3. Update environment variables with live keys
4. Ensure your domain is added to Razorpay's allowed domains

## Support

If you encounter any issues:

1. Check the [Razorpay Documentation](https://razorpay.com/docs/)
2. Review the error logs in your browser console and server logs
3. Ensure all environment variables are correctly set
4. Verify your Razorpay account status

## Security Notes

- Never commit your `.env.local` file to version control
- Use test keys for development and live keys only for production
- Regularly rotate your API keys
- Monitor your Razorpay dashboard for any suspicious activity
