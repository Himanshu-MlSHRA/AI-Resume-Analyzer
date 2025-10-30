# Fake Payment System

This document explains how to use the fake payment system for testing the subscription functionality without requiring real Stripe integration.

## 🎯 Overview

The fake payment system allows you to test the complete subscription flow without:
- Setting up Stripe account
- Using real payment methods
- Processing actual transactions
- Handling webhooks

## 🔧 Configuration

The payment system is configured in `lib/payment-config.js`:

```javascript
export const PAYMENT_SYSTEM = 'fake' // 'fake' | 'stripe'
```

## 🧪 Test Cards

The system includes several test cards that simulate different payment scenarios:

### Success Cards
- **4242424242424242** - Visa (Success)
- **5555555555554444** - Mastercard (Success)

### Failure Cards
- **4000000000000002** - Visa (Declined)
- **4000000000000069** - Visa (Expired)
- **4000002500003155** - Visa (3D Secure Required)

## 🚀 How to Use

### 1. Start the Application
```bash
npm run dev
```

### 2. Go to Signup Page
Navigate to `http://localhost:3001/auth/signup`

### 3. Complete the Flow
1. **Step 1**: Fill in personal information
2. **Step 2**: Select a subscription plan
3. **Step 3**: Use fake payment form

### 4. Test Different Scenarios
- Click on test cards to auto-fill the form
- Try different card numbers to see various responses
- Test the complete signup and authentication flow

## 📋 Features

### Fake Payment Form
- **Card Number Input**: Auto-formats with spaces
- **Expiry Input**: Auto-formats as MM/YY
- **CVC Input**: Masked with show/hide toggle
- **Cardholder Name**: Required field
- **Test Card Buttons**: One-click form filling

### Payment Processing
- **Simulated Delay**: 2-second processing time
- **Error Handling**: Different responses based on card number
- **Success Flow**: Creates user account with subscription
- **Authentication**: Automatically signs in the user

### Subscription Management
- **Active Subscription**: User gets premium access
- **Plan Details**: Shows selected plan information
- **Billing Period**: Simulated start/end dates
- **Status Tracking**: Active subscription status

## 🔄 Switching to Real Stripe

When ready for production:

1. **Update Configuration**:
   ```javascript
   export const PAYMENT_SYSTEM = 'stripe'
   ```

2. **Set Up Stripe**:
   - Follow `STRIPE_SETUP.md` guide
   - Add API keys to environment variables
   - Create products and prices in Stripe Dashboard

3. **Test Real Payments**:
   - Use Stripe test cards
   - Verify webhook handling
   - Test subscription management

## 🛠️ API Endpoints

### Fake Payment API
- **Endpoint**: `/api/fake-payment`
- **Method**: POST
- **Body**: `{ userData, planId, paymentData }`
- **Response**: `{ success, user, token }`

### Real Stripe API
- **Endpoint**: `/api/create-checkout-session`
- **Method**: POST
- **Body**: `{ userData, planId }`
- **Response**: `{ sessionId, url }`

## 🎨 UI Components

### FakePaymentAuthenticator
- **Location**: `components/fake-payment-authenticator.jsx`
- **Features**: 
  - Test mode banner
  - Payment summary
  - Test card selection
  - Payment form
  - Error handling

### SubscriptionPlans
- **Location**: `components/subscription-plans.jsx`
- **Features**:
  - Plan comparison
  - Pricing display
  - Feature lists
  - Selection interface

## 🔍 Testing Scenarios

### Successful Payment
1. Use card: `4242424242424242`
2. Fill in any valid details
3. Click "Pay"
4. Should redirect to builder page

### Declined Payment
1. Use card: `4000000000000002`
2. Fill in any valid details
3. Click "Pay"
4. Should show error message

### Expired Card
1. Use card: `4000000000000069`
2. Fill in any valid details
3. Click "Pay"
4. Should show expiration error

## 📱 User Experience

### Signup Flow
1. **Personal Info** → **Plan Selection** → **Payment** → **Success**
2. Progress indicators show current step
3. Back/forward navigation between steps
4. Form validation at each step

### Payment Experience
1. **Test Mode Banner**: Clear indication of fake system
2. **Test Cards**: Easy selection of different scenarios
3. **Form Validation**: Real-time error checking
4. **Processing State**: Loading indicators during payment

### Post-Payment
1. **Automatic Login**: User is signed in immediately
2. **Subscription Active**: Premium features unlocked
3. **Redirect to Builder**: Seamless transition to app

## 🚨 Important Notes

### Security
- **No Real Data**: No actual payment information is processed
- **Local Storage**: User data stored locally for testing
- **Fake Tokens**: JWT tokens are generated but not validated externally

### Limitations
- **No Webhooks**: Subscription events are simulated
- **No Refunds**: Cancellation is handled locally
- **No Analytics**: Payment metrics are not tracked
- **No Compliance**: PCI compliance not required

### Production Readiness
- **Environment Variables**: Set up real Stripe keys
- **Webhook Handling**: Implement real webhook processing
- **Error Handling**: Add comprehensive error management
- **Monitoring**: Set up payment monitoring and alerts

## 🎉 Benefits

### Development
- **Fast Testing**: No external dependencies
- **Cost Effective**: No transaction fees
- **Reliable**: Consistent test results
- **Flexible**: Easy to modify test scenarios

### User Experience
- **Realistic Flow**: Mirrors real payment process
- **Error Handling**: Tests various failure scenarios
- **Responsive Design**: Works on all devices
- **Accessibility**: Proper form labels and validation

The fake payment system provides a complete testing environment for your subscription-based resume builder! 🚀
