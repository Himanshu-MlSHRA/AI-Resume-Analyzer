"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Loader2, User, Sparkles } from "lucide-react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/components/auth-provider"

export default function PaymentSuccessPage() {
  const { signInWithToken } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successData, setSuccessData] = useState(null)
  const [isSigningIn, setIsSigningIn] = useState(false)

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search)
        const sessionId = urlParams.get('session_id')
        
        if (!sessionId) {
          setError('No session ID found')
          setIsLoading(false)
          return
        }

        // Verify the payment with your backend
        const response = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ sessionId }),
        })

        const data = await response.json()

        if (response.ok) {
          // Payment verified successfully, store success data
          setSuccessData(data)
          setIsLoading(false)
          
          // Automatically sign in the user
          if (data.user && data.token) {
            setIsSigningIn(true)
            const signInResult = await signInWithToken(data.user, data.token)
            
            if (signInResult && signInResult.success) {
              // Redirect to builder after successful sign in
              setTimeout(() => {
                window.location.href = "/builder"
              }, 2000)
            } else {
              setError('Account created but sign in failed. Please try signing in manually.')
            }
            setIsSigningIn(false)
          }
        } else {
          setError(data.error || 'Payment verification failed')
          setIsLoading(false)
        }
      } catch (error) {
        setError('Network error. Please contact support.')
        setIsLoading(false)
      }
    }

    handlePaymentSuccess()
  }, [signInWithToken])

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
                  <Link href="/support">Contact Support</Link>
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
      <Navigation showBackButton={false} title="Welcome!" />
      <div className="flex items-center justify-center p-4 pt-20">
        <Card className="border-border max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <div className="relative mb-6">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-2" />
              <div className="absolute -top-1 -right-1 bg-primary rounded-full p-1">
                <User className="h-4 w-4 text-primary-foreground" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-foreground mb-2">Account Created Successfully!</h2>
            <p className="text-muted-foreground mb-4">
              🎉 Welcome to ResumeAI! Your account has been created and your subscription is now active.
            </p>
            
            {successData && successData.user && (
              <div className="bg-muted/50 rounded-lg p-3 mb-4 text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Account Details:</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  <strong>Name:</strong> {successData.user.firstName} {successData.user.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Email:</strong> {successData.user.email}
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Plan:</strong> {successData.user.subscription?.plan || 'Premium'}
                </p>
              </div>
            )}
            
            {isSigningIn ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Signing you in...</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Redirecting to resume builder in a moment...
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Button asChild className="w-full">
                  <Link href="/builder">Start Building Resume</Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/profile">View Profile</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
