"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  CreditCard, 
  Calendar, 
  Crown, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  Loader2,
  RefreshCw
} from "lucide-react"
import { formatPrice, SUBSCRIPTION_PLANS } from "@/lib/subscription-plans"
import { useAuth } from "@/components/auth-provider"

export function SubscriptionManagement() {
  const { user, updateUser } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const subscription = user?.subscription
  const planData = subscription?.plan ? SUBSCRIPTION_PLANS[subscription.plan] : null

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'trialing':
        return <CheckCircle className="h-4 w-4 text-blue-600" />
      case 'past_due':
        return <AlertCircle className="h-4 w-4 text-orange-600" />
      case 'canceled':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'trialing':
        return 'bg-blue-100 text-blue-800'
      case 'past_due':
        return 'bg-orange-100 text-orange-800'
      case 'canceled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Subscription cancelled successfully. You will retain access until the end of your billing period.')
        // Refresh user data
        await updateUser()
      } else {
        setError(data.error || 'Failed to cancel subscription')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReactivateSubscription = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/reactivate-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Subscription reactivated successfully!')
        // Refresh user data
        await updateUser()
      } else {
        setError(data.error || 'Failed to reactivate subscription')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!subscription || !planData) {
    return (
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5" />
            Subscription
          </CardTitle>
          <CardDescription>No active subscription found</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            You don't have an active subscription. Subscribe to unlock premium features.
          </p>
          <Button asChild>
            <a href="/auth/signup">Subscribe Now</a>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Current Subscription */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5" />
            Current Subscription
          </CardTitle>
          <CardDescription>Manage your subscription and billing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-3 py-2 rounded-md text-sm">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 px-3 py-2 rounded-md text-sm">
              {success}
            </div>
          )}

          {/* Plan Details */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">{planData.name}</h3>
              <p className="text-muted-foreground">{planData.description}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{formatPrice(planData.price)}</div>
              <div className="text-sm text-muted-foreground">
                per {planData.interval}
              </div>
            </div>
          </div>

          <Separator />

          {/* Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getStatusIcon(subscription.status)}
              <span className="font-medium">Status</span>
            </div>
            <Badge className={getStatusColor(subscription.status)}>
              {subscription.status?.charAt(0).toUpperCase() + subscription.status?.slice(1)}
            </Badge>
          </div>

          {/* Billing Period */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Current Period</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {formatDate(subscription.currentPeriodStart)} - {formatDate(subscription.currentPeriodEnd)}
            </span>
          </div>

          {/* Next Billing */}
          {subscription.status === 'active' && !subscription.cancelAtPeriodEnd && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Next Billing</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {formatDate(subscription.currentPeriodEnd)}
              </span>
            </div>
          )}

          {/* Cancellation Notice */}
          {subscription.cancelAtPeriodEnd && (
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium text-orange-800 dark:text-orange-200 mb-1">
                    Subscription Cancelled
                  </div>
                  <div className="text-orange-700 dark:text-orange-300">
                    Your subscription will end on {formatDate(subscription.currentPeriodEnd)}. 
                    You can reactivate it anytime before then.
                  </div>
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Actions */}
          <div className="flex gap-2">
            {subscription.cancelAtPeriodEnd ? (
              <Button 
                onClick={handleReactivateSubscription} 
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Reactivate Subscription
              </Button>
            ) : (
              <Button 
                variant="destructive" 
                onClick={handleCancelSubscription} 
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                Cancel Subscription
              </Button>
            )}
            
            <Button variant="outline" asChild>
              <a href="/auth/signup">Change Plan</a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Plan Features</CardTitle>
          <CardDescription>What's included in your current plan</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {planData.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
