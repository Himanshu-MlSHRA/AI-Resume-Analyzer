"use client"

import { useAuth } from "@/components/auth-provider"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle, RefreshCw, Database, Key, User } from "lucide-react"

export function AuthDebugger() {
  const { user, token, isLoading, isAuthenticated, signIn, signUp } = useAuth()
  const [debugInfo, setDebugInfo] = useState({})
  const [testResults, setTestResults] = useState({})

  useEffect(() => {
    // Gather debug information
    const info = {
      localStorage: {
        authToken: localStorage.getItem("authToken"),
        user: localStorage.getItem("user"),
      },
      sessionStorage: {
        authToken: sessionStorage.getItem("authToken"),
        user: sessionStorage.getItem("user"),
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        hasMongoUri: !!process.env.MONGODB_URI,
        hasJwtSecret: !!process.env.JWT_SECRET,
      },
      authState: {
        user,
        token,
        isLoading,
        isAuthenticated,
      }
    }
    setDebugInfo(info)
  }, [user, token, isLoading, isAuthenticated])

  const testDatabaseConnection = async () => {
    try {
      const response = await fetch("/api/test-db")
      const data = await response.json()
      setTestResults(prev => ({ ...prev, database: data }))
    } catch (error) {
      setTestResults(prev => ({ ...prev, database: { error: error.message } }))
    }
  }

  const testAuthEndpoint = async () => {
    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "test@test.com", password: "test123" })
      })
      const data = await response.json()
      setTestResults(prev => ({ ...prev, authEndpoint: data }))
    } catch (error) {
      setTestResults(prev => ({ ...prev, authEndpoint: { error: error.message } }))
    }
  }

  const clearAuthData = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("user")
    sessionStorage.removeItem("authToken")
    sessionStorage.removeItem("user")
    window.location.reload()
  }

  const createTestUser = async () => {
    try {
      const result = await signUp({
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        password: "test123456"
      })
      setTestResults(prev => ({ ...prev, testUser: result }))
    } catch (error) {
      setTestResults(prev => ({ ...prev, testUser: { error: error.message } }))
    }
  }

  return (
    <div className="space-y-6 p-6">
      <Card className="border-red-200 bg-red-50 dark:bg-red-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
            <AlertCircle className="h-5 w-5" />
            Authentication Debug Panel
          </CardTitle>
          <CardDescription>
            Debug information for authentication issues
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Auth State */}
          <div>
            <h3 className="font-semibold mb-2">Current Authentication State</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>User:</span>
                <Badge variant={user ? "default" : "destructive"}>
                  {user ? "Present" : "None"}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                <span>Token:</span>
                <Badge variant={token ? "default" : "destructive"}>
                  {token ? "Present" : "None"}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                <span>Loading:</span>
                <Badge variant={isLoading ? "secondary" : "outline"}>
                  {isLoading ? "Yes" : "No"}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                <span>Authenticated:</span>
                <Badge variant={isAuthenticated ? "default" : "destructive"}>
                  {isAuthenticated ? "Yes" : "No"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Local Storage Debug */}
          <div>
            <h3 className="font-semibold mb-2">Local Storage</h3>
            <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm">
              <div><strong>authToken:</strong> {debugInfo.localStorage?.authToken || "Not found"}</div>
              <div><strong>user:</strong> {debugInfo.localStorage?.user || "Not found"}</div>
            </div>
          </div>

          {/* Environment Variables */}
          <div>
            <h3 className="font-semibold mb-2">Environment Variables</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                <span>MongoDB URI:</span>
                <Badge variant={debugInfo.environment?.hasMongoUri ? "default" : "destructive"}>
                  {debugInfo.environment?.hasMongoUri ? "Set" : "Missing"}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                <span>JWT Secret:</span>
                <Badge variant={debugInfo.environment?.hasJwtSecret ? "default" : "destructive"}>
                  {debugInfo.environment?.hasJwtSecret ? "Set" : "Missing"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Test Actions */}
          <div>
            <h3 className="font-semibold mb-2">Test Actions</h3>
            <div className="flex flex-wrap gap-2">
              <Button onClick={testDatabaseConnection} variant="outline" size="sm">
                Test Database
              </Button>
              <Button onClick={testAuthEndpoint} variant="outline" size="sm">
                Test Auth Endpoint
              </Button>
              <Button onClick={createTestUser} variant="outline" size="sm">
                Create Test User
              </Button>
              <Button onClick={clearAuthData} variant="destructive" size="sm">
                Clear Auth Data
              </Button>
            </div>
          </div>

          {/* Test Results */}
          {Object.keys(testResults).length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Test Results</h3>
              <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm">
                <pre>{JSON.stringify(testResults, null, 2)}</pre>
              </div>
            </div>
          )}

          {/* Debug JSON */}
          <div>
            <h3 className="font-semibold mb-2">Full Debug Info</h3>
            <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-sm max-h-64 overflow-auto">
              <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
