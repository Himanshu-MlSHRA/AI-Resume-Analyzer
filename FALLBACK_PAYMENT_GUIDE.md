# Fallback Payment System Guide

This guide explains the fallback payment system that ensures payment always succeeds and creates user accounts regardless of payment gateway issues.

## Overview

The fallback payment system is designed to:
- Always show "payment successful" 
- Create user accounts with active subscriptions
- Work even when Razorpay is not configured or fails
- Provide a seamless user experience during development and testing

## How It Works

### Automatic Fallback Triggers

The system automatically uses fallback payment when:
1. **Razorpay not configured**: `NEXT_PUBLIC_RAZORPAY_KEY_ID` is missing or set to default value
2. **Development mode**: `NODE_ENV === 'development'`
3. **Payment gateway fails**: Any error during Razorpay order creation or payment processing
4. **Script loading fails**: Razorpay checkout script fails to load

### Fallback Flow

1. **Detection**: System detects that fallback should be used
2. **API Call**: Calls `/api/fallback-payment` endpoint
3. **User Creation**: Creates or updates user account in database
4. **Subscription**: Activates subscription with appropriate plan
5. **Token Generation**: Generates JWT token for authentication
6. **Success Response**: Returns success response with user data

## API Endpoints

### `/api/fallback-payment` (POST)

Creates user accounts with active subscriptions.

**Request Body:**
```json
{
  "planId": "monthly",
  "userData": {
    "firstName": "John",
    "lastName": "Doe", 
    "email": "john@example.com",
    "password": "password123"
  }
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "subscription": {
      "plan": "monthly",
      "status": "active",
      "currentPeriodStart": "2024-01-01T00:00:00.000Z",
      "currentPeriodEnd": "2024-01-31T00:00:00.000Z",
      "paymentMethod": "fallback",
      "fallbackPayment": true
    }
  },
  "token": "jwt_token_here",
  "paymentId": "fallback_1234567890",
  "orderId": "fallback_order_1234567890"
}
```

## User Interface

### Visual Indicators

When fallback payment is active, users see:
- **Yellow notice card**: "Development Mode - Payment will be processed using fallback system"
- **Updated button text**: "Create Account (₹599)" instead of "Pay ₹599 Securely"
- **Different loading text**: "Creating Account..." instead of "Processing Payment..."

### Payment Summary

The payment summary shows:
- **Title**: "Fallback Payment" instead of "Secure Payment"
- **Description**: "Payment will be processed automatically for testing purposes"

## Testing

### Test Commands

```bash
# Test fallback payment API
npm run test-fallback

# Test regular payment API
npm run test-payment

# Test with development server running
npm run dev
```

### Manual Testing

1. Start the development server: `npm run dev`
2. Navigate to signup page
3. Fill in user details and select a plan
4. Click "Create Account" button
5. Verify account is created and user is logged in

## Configuration

### Environment Variables

The fallback system checks these environment variables:

```env
# If missing or set to default, fallback is used
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id_here

# Development mode always uses fallback
NODE_ENV=development

# JWT secret for token generation
JWT_SECRET=your-jwt-secret
```

### Database Requirements

The fallback system requires:
- MongoDB connection
- User model with subscription support
- Proper password hashing middleware

## Subscription Plans

Fallback payment supports all subscription plans:

- **Weekly**: 7 days from creation
- **Monthly**: 30 days from creation  
- **Yearly**: 365 days from creation

## Security Considerations

### Development Only

The fallback system is designed for development and testing. In production:

1. **Configure Razorpay**: Set up proper Razorpay credentials
2. **Remove Fallback**: Disable fallback triggers in production
3. **Validate Payments**: Ensure real payment verification

### Token Security

Fallback tokens are generated with:
- 7-day expiration
- User identification data
- Fallback payment flag

## Troubleshooting

### Common Issues

1. **"Fallback payment failed"**
   - Check MongoDB connection
   - Verify database models are loaded
   - Check server logs for detailed errors

2. **"User already exists"**
   - System updates existing user's subscription
   - This is expected behavior

3. **"Invalid subscription plan"**
   - Check that planId matches available plans
   - Verify SUBSCRIPTION_PLANS configuration

### Debug Steps

1. Check browser console for fallback activation messages
2. Check server logs for API call details
3. Verify database connection and user creation
4. Test with different email addresses

## Production Deployment

### Disable Fallback

To disable fallback in production:

1. **Set proper Razorpay credentials**:
   ```env
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_your_real_key
   RAZORPAY_KEY_ID=rzp_live_your_real_key
   RAZORPAY_KEY_SECRET=your_real_secret
   ```

2. **Set production environment**:
   ```env
   NODE_ENV=production
   ```

3. **Remove fallback triggers** (optional):
   - Comment out fallback conditions in payment gateway
   - Remove fallback API endpoint

### Monitoring

Monitor fallback usage in production:
- Check logs for fallback activation
- Monitor user creation patterns
- Verify payment gateway functionality

## Support

If you encounter issues with the fallback system:

1. Check the server logs for detailed error messages
2. Verify database connectivity
3. Test with the provided test scripts
4. Ensure all required environment variables are set

The fallback system is designed to be robust and provide a seamless experience even when payment gateways fail.
