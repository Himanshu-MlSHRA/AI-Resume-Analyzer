"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  FileText, 
  ArrowLeft, 
  User, 
  Settings, 
  LogOut, 
  Moon, 
  Sun
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"
import { useTheme } from "next-themes"

export function Navigation({ showBackButton = false, backUrl = null, title = null }) {
  const { user, isAuthenticated, signOut } = useAuth()
  const { theme, setTheme, resolvedTheme } = useTheme()

  // Debug logging
  console.log("Navigation - isAuthenticated:", isAuthenticated)
  console.log("Navigation - user:", user)
  console.log("Navigation - theme:", theme, "resolvedTheme:", resolvedTheme)

  const handleBack = () => {
    if (backUrl) {
      window.location.href = backUrl
    } else {
      window.history.back()
    }
  }

  const handleSignOut = () => {
    signOut()
  }

  const toggleTheme = () => {
    const currentTheme = resolvedTheme || theme
    setTheme(currentTheme === "light" ? "dark" : "light")
  }

  const getUserInitials = (user) => {
    if (!user) return "U"
    const firstName = user.firstName || user.name?.split(' ')[0] || ""
    const lastName = user.lastName || user.name?.split(' ')[1] || ""
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U"
  }

  const getUserDisplayName = (user) => {
    if (!user) return "User"
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`
    }
    return user.name || user.email?.split('@')[0] || "User"
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-all duration-500">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left side - Back button and Logo */}
          <div className="flex items-center gap-4">
            {showBackButton && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-all duration-300"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            )}
            
            {/* Logo with Home Link */}
            <Link 
              href="/" 
              className="flex items-center space-x-2 group transition-all duration-300 hover:scale-105"
              aria-label="Go to homepage"
            >
              <div className="relative">
                <FileText className="h-7 w-7 text-blue-600 transition-all duration-500 group-hover:rotate-12" />
                <div className="absolute inset-0 bg-blue-100 dark:bg-blue-900 rounded-full blur-md opacity-50 group-hover:opacity-70 -z-10 transition-all duration-300" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ResumeAI
              </span>
            </Link>
          </div>

          {/* Center - Page Title */}
          {title && (
            <div className="hidden md:block">
              <h1 className="text-lg font-semibold text-foreground">{title}</h1>
            </div>
          )}

          {/* Right side - Theme toggle and Profile */}
          <div className="flex items-center space-x-2">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300"
              aria-label={(resolvedTheme || theme) === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {(resolvedTheme || theme) === 'dark' ? (
                <Sun className="h-5 w-5 text-yellow-400 transition-all duration-300 transform hover:rotate-12" />
              ) : (
                <Moon className="h-5 w-5 text-gray-600 transition-all duration-300 transform hover:-rotate-12" />
              )}
            </Button>

            {/* User Info and Actions */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* User Avatar and Name */}
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profilePicture} alt={getUserDisplayName(user)} />
                    <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 text-sm font-medium">
                      {getUserInitials(user)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium text-foreground">
                      {getUserDisplayName(user)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {user?.email}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/profile" className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span className="hidden sm:inline">Profile</span>
                    </Link>
                  </Button>
                  
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/settings" className="flex items-center gap-1">
                      <Settings className="h-4 w-4" />
                      <span className="hidden sm:inline">Settings</span>
                    </Link>
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    className="flex items-center gap-1 text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

// Simple back button component for pages that need just a back button
export function BackButton({ url = null, label = "Back" }) {
  const handleBack = () => {
    if (url) {
      window.location.href = url
    } else {
      window.history.back()
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleBack}
      className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-all duration-300 mb-4"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Button>
  )
}
