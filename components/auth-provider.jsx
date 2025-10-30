"use client"

import { createContext, useContext, useState, useEffect } from "react"

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [token, setToken] = useState(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    // Set client-side flag
    setIsClient(true)
    
    // Check if user is authenticated on mount
    const checkAuth = () => {
      try {
        const storedToken = localStorage.getItem("authToken")
        const userData = localStorage.getItem("user")

        console.log("Auth check - storedToken:", storedToken)
        console.log("Auth check - userData:", userData)

        if (storedToken && userData) {
          try {
            const parsedUser = JSON.parse(userData)
            setToken(storedToken)
            setUser(parsedUser)
            console.log("Auth check - user set:", parsedUser)
          } catch (parseError) {
            console.error("Failed to parse user data:", parseError)
            // Clear corrupted data
            localStorage.removeItem("authToken")
            localStorage.removeItem("user")
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const signIn = async (email, password) => {
    try {
      console.log("Signing in with:", email)
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()
      console.log("Sign in response:", data)

      if (!response.ok) {
        return { success: false, error: data.error || "Sign in failed" }
      }

      // Store token and user data
      localStorage.setItem("authToken", data.token)
      localStorage.setItem("user", JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)

      console.log("User set:", data.user)
      console.log("Token set:", data.token)

      return { success: true, user: data.user }
    } catch (error) {
      console.error("Sign in error:", error)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const signInWithToken = async (userData, token) => {
    try {
      console.log("Signing in with token:", userData)
      
      // Validate user data and token
      if (!userData || !token) {
        throw new Error("Missing user data or token")
      }
      
      if (!userData.email || !userData.firstName || !userData.lastName) {
        throw new Error("Invalid user data structure")
      }
      
      // Store token and user data
      localStorage.setItem("authToken", token)
      localStorage.setItem("user", JSON.stringify(userData))
      setToken(token)
      setUser(userData)

      console.log("User set:", userData)
      console.log("Token set:", token)

      return { success: true, user: userData }
    } catch (error) {
      console.error("Sign in with token error:", error)
      return { success: false, error: error.message || "Authentication failed" }
    }
  }

  const signUp = async (userData) => {
    try {
      console.log("Signing up with:", userData)
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })

      const data = await response.json()
      console.log("Sign up response:", data)

      if (!response.ok) {
        return { success: false, error: data.error || "Registration failed" }
      }

      // Store token and user data
      localStorage.setItem("authToken", data.token)
      localStorage.setItem("user", JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)

      console.log("User set:", data.user)
      console.log("Token set:", data.token)

      return { success: true, user: data.user }
    } catch (error) {
      console.error("Sign up error:", error)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const signOut = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("user")
    setToken(null)
    setUser(null)
    window.location.href = "/"
  }

  const updateUser = async (userData) => {
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(userData),
      })

      const data = await response.json()

      if (!response.ok) {
        return { success: false, error: data.error || "Update failed" }
      }

      // Update stored user data
      localStorage.setItem("user", JSON.stringify(data.user))
      setUser(data.user)

      return { success: true, user: data.user }
    } catch (error) {
      console.error("Update user error:", error)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  const refreshUser = async () => {
    try {
      if (!token) {
        return { success: false, error: "No authentication token" }
      }

      const response = await fetch("/api/auth/profile", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        return { success: false, error: data.error || "Failed to refresh user data" }
      }

      // Update stored user data
      localStorage.setItem("user", JSON.stringify(data.user))
      setUser(data.user)

      return { success: true, user: data.user }
    } catch (error) {
      console.error("Refresh user error:", error)
      return { success: false, error: "Network error. Please try again." }
    }
  }

  // Helper function to check if user has active subscription
  const hasActiveSubscription = (user) => {
    if (!user || !user.subscription) {
      console.log("No user or subscription data:", { user: !!user, subscription: user?.subscription })
      return false
    }
    
    if (!user.subscription.status) {
      console.log("No subscription status:", user.subscription)
      return false
    }
    
    const activeStatuses = ['active', 'trialing']
    const hasActiveStatus = activeStatuses.includes(user.subscription.status)
    
    if (!hasActiveStatus) {
      console.log("Subscription status not active:", user.subscription.status)
      return false
    }
    
    // Check if subscription period is still valid
    if (user.subscription.currentPeriodEnd) {
      const isPeriodValid = new Date(user.subscription.currentPeriodEnd) > new Date()
      console.log("Subscription period valid:", isPeriodValid, "End date:", user.subscription.currentPeriodEnd)
      return isPeriodValid
    }
    
    // If no end date, assume it's valid if status is active
    console.log("No end date, assuming valid for active status")
    return true
  }

  // For development/testing: allow authentication without subscription
  const isAuthenticated = isClient && !!user && !!token
  
  // Debug logging (only on client side)
  if (isClient) {
    console.log("AuthProvider - user:", user)
    console.log("AuthProvider - token:", token)
    console.log("AuthProvider - hasActiveSubscription:", hasActiveSubscription(user))
    console.log("AuthProvider - isAuthenticated:", isAuthenticated)
  }

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated,
    signIn,
    signInWithToken,
    signUp,
    signOut,
    updateUser,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
