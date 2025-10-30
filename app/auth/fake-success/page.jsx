"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Loader2, CreditCard } from "lucide-react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/components/auth-provider"

export default function FakePaymentSuccessPage() {
  const { signIn } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [paymentData, setPaymentData] = useState(null)

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      try {
        // Get payment data from URL params or localStorage
        const urlParams = new URLSearchParams(window.location.search)
        const sessionId = urlParams.get('session_id')
        
        if (!sessionId) {
          setError('No session ID found')
          setIsLoading(false)
          return
        }

        // Simulate payment verification
        await new Promise(resolve => setTimeout(resolve, 1500))

        // Get user data from localStorage (set by fake payment)
        const userData = localStorage.getItem('user')
        const token = localStorage.getItem('token')

        if (userData && token) {
          const user = JSON.parse(userData)
          setPaymentData({
            user: user,
            sessionId: sessionId,
            amount: user.subscription?.plan === 'weekly' ? '₹199' : 
                   user.subscription?.plan === 'monthly' ? '₹599' : '₹4999'
          })
          
          // Sign in the user
          await signIn(user, token)
          setIsLoading(false)
        } else {
          setError('Payment data not found')
          setIsLoading(false)
        }
      } catch (error) {
        setError('Payment verification failed')
        setIsLoading(false)
      }
    }

    handlePaymentSuccess()
  }, [signIn])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation showBackButton={false} title="Payment Processing" />
        <div className="flex items-center justify-center p-4 pt-20">
          <Card className="border-border max-w-md mx-auto">
            <CardContent className="pt-6 text-center">
              <Loader2 className="h-12 w-12 text-primary mx-auto mb-4 animate-spin" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Processing Payment</h2>
              <p className="text-muted-foreground">Please wait while we verify your payment...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation showBackButton={false} title="Payment Error" />
        <div className="flex items-center justify-center p-4 pt-20">
          <Card className="border-border max-w-md mx-auto">
            <CardContent className="pt-6 text-center">
              <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Payment Failed</h2>
              <p className="text-muted-foreground mb-4">{error}</p>
              <div className="space-y-2">
                <Button asChild className="w-full">
                  <Link href="/auth/signup">Try Again</Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/">Back to Home</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation showBackButton={false} title="Payment Successful!" />
      <div className="flex items-center justify-center p-4 pt-20">
        <Card className="border-border max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Payment Successful!</h2>
            <p className="text-muted-foreground mb-4">
              Welcome to ResumeAI! Your subscription is now active and you can start building professional resumes.
            </p>
            
            {paymentData && (
              <div className="bg-muted/50 rounded-lg p-4 mb-4 text-left">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Payment Details</span>
                </div>
                <div className="text-sm space-y-1">
                  <p><strong>Amount:</strong> {paymentData.amount}</p>
                  <p><strong>Plan:</strong> {paymentData.user.subscription?.plan}</p>
                  <p><strong>Status:</strong> Active</p>
                  <p><strong>Session ID:</strong> {paymentData.sessionId}</p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/builder">Start Building Resume</Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link href="/profile">View Profile</Link>
              </Button>
            </div>

            <div className="mt-4 text-xs text-muted-foreground">
              <p>🔒 This was a fake payment for testing purposes</p>
              <p>No real money was charged</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
