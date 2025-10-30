"use client"

import { useAuth } from "./auth-provider"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"

export function AuthDebug() {
  const { user, token, isAuthenticated, isLoading, refreshUser } = useAuth()

  const handleRefresh = async () => {
    const result = await refreshUser()
    if (result.success) {
      console.log("User data refreshed:", result.user)
    } else {
      console.error("Failed to refresh user:", result.error)
    }
  }

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50 bg-background/95 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Auth Debug</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <div>
          <strong>Loading:</strong> {isLoading ? "Yes" : "No"}
        </div>
        <div>
          <strong>Authenticated:</strong> {isAuthenticated ? "Yes" : "No"}
        </div>
        <div>
          <strong>Has Token:</strong> {token ? "Yes" : "No"}
        </div>
        <div>
          <strong>Has User:</strong> {user ? "Yes" : "No"}
        </div>
        {user && (
          <>
            <div>
              <strong>Email:</strong> {user.email}
            </div>
            <div>
              <strong>Name:</strong> {user.firstName} {user.lastName}
            </div>
            <div>
              <strong>Subscription:</strong> {user.subscription?.status || "None"}
            </div>
            <div>
              <strong>Plan:</strong> {user.subscription?.plan || "None"}
            </div>
            <div>
              <strong>Period End:</strong> {user.subscription?.currentPeriodEnd ? new Date(user.subscription.currentPeriodEnd).toLocaleDateString() : "None"}
            </div>
          </>
        )}
        <Button onClick={handleRefresh} size="sm" className="w-full">
          Refresh User Data
        </Button>
      </CardContent>
    </Card>
  )
}

