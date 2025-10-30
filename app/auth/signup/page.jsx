"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { FileText, Mail, Lock, Eye, EyeOff, User, CreditCard, Shield, CheckCircle, Sparkles } from "lucide-react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { SubscriptionPlans } from "@/components/subscription-plans"
import RealPaymentGateway from "@/components/real-payment-gateway"
import { SUBSCRIPTION_PLANS, formatPrice } from "@/lib/subscription-plans"
import { useAuth } from "@/components/auth-provider"

export default function SignUpPage() {
  const { signInWithToken } = useAuth()
  const [currentStep, setCurrentStep] = useState(1) // 1: Personal Info, 2: Subscription, 3: Payment
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [selectedPlan, setSelectedPlan] = useState('monthly')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validatePersonalInfo = () => {
    const newErrors = {}

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required"
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required"
    }

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = "Password must contain uppercase, lowercase, and number"
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNextStep = () => {
    if (currentStep === 1 && validatePersonalInfo()) {
      setCurrentStep(2)
    }
  }

  const handlePlanSelect = (planId) => {
    setSelectedPlan(planId)
  }

  const handlePayment = async (paymentData) => {
    setIsLoading(true)
    setErrors({})

    try {
      console.log('Payment successful:', paymentData)

      // Store token in localStorage
      localStorage.setItem('authToken', paymentData.token)
      localStorage.setItem('userData', JSON.stringify(paymentData.user))
      
      // Sign in the user using the auth provider
      const signInResult = await signInWithToken(paymentData.user, paymentData.token)
      console.log('Sign in result:', signInResult)
      
      if (signInResult && signInResult.success) {
        // Show payment success state
        setPaymentSuccess(true)
        
        // Redirect to builder after showing success message
        setTimeout(() => {
          window.location.href = "/builder"
        }, 3000)
      } else {
        setErrors({ general: "Authentication failed. Please try again." })
      }
    } catch (error) {
      console.error('Payment processing error:', error)
      setErrors({ general: 'Payment processing failed. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePaymentCancel = () => {
    setCurrentStep(2) // Go back to plan selection
  }

  const selectedPlanData = SUBSCRIPTION_PLANS[selectedPlan]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <Navigation showBackButton={true} backUrl="/" title="Sign Up" />
      
      <div className="flex items-center justify-center p-4 pt-20">
        <div className="w-full max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Create your account</h1>
            <p className="text-muted-foreground">Start building professional resumes with AI assistance</p>
          </div>

          {/* Progress Steps */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${currentStep >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  {currentStep > 1 ? '✓' : '1'}
                </div>
                <span className="text-sm font-medium">Personal Info</span>
              </div>
              <div className="w-8 h-px bg-border"></div>
              <div className={`flex items-center space-x-2 ${currentStep >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  {currentStep > 2 ? '✓' : '2'}
                </div>
                <span className="text-sm font-medium">Choose Plan</span>
              </div>
              <div className="w-8 h-px bg-border"></div>
              <div className={`flex items-center space-x-2 ${currentStep >= 3 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 3 ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  3
                </div>
                <span className="text-sm font-medium">Payment</span>
              </div>
            </div>
          </div>

          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <Card className="border-border max-w-md mx-auto">
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center">Personal Information</CardTitle>
                <CardDescription className="text-center">Tell us about yourself</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => { e.preventDefault(); handleNextStep(); }} className="space-y-4">
                  {errors.general && (
                    <div className="bg-destructive/10 border border-destructive/20 text-destructive px-3 py-2 rounded-md text-sm">
                      {errors.general}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="firstName"
                          placeholder="John"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                          className={`pl-10 ${errors.firstName ? "border-destructive" : ""}`}
                        />
                      </div>
                      {errors.firstName && <p className="text-destructive text-sm">{errors.firstName}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
                        className={errors.lastName ? "border-destructive" : ""}
                      />
                      {errors.lastName && <p className="text-destructive text-sm">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="john.doe@email.com"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        className={`pl-10 ${errors.email ? "border-destructive" : ""}`}
                      />
                    </div>
                    {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={(e) => handleInputChange("password", e.target.value)}
                        className={`pl-10 pr-10 ${errors.password ? "border-destructive" : ""}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-destructive text-sm">{errors.password}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                        className={`pl-10 pr-10 ${errors.confirmPassword ? "border-destructive" : ""}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-destructive text-sm">{errors.confirmPassword}</p>}
                  </div>

                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="terms" required className="rounded border-border" />
                    <Label htmlFor="terms" className="text-sm">
                      I agree to the{" "}
                      <Link href="/terms" className="text-accent hover:underline">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="text-accent hover:underline">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>

                  <Button type="submit" className="w-full">
                    Continue to Plan Selection
                  </Button>
                </form>

                <div className="mt-6 text-center text-sm">
                  <span className="text-muted-foreground">Already have an account? </span>
                  <Link href="/auth/signin" className="text-accent hover:underline font-medium">
                    Sign in
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Subscription Plans */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <SubscriptionPlans onPlanSelect={handlePlanSelect} />
              
              <div className="flex justify-center space-x-4">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  Back
                </Button>
                <Button onClick={() => setCurrentStep(3)}>
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Payment Summary */}
          {currentStep === 3 && !paymentSuccess && (
            <div className="max-w-2xl mx-auto">
              {errors.success && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 px-4 py-3 rounded-md text-sm mb-6 text-center">
                  {errors.success}
                </div>
              )}
              <RealPaymentGateway
                selectedPlan={selectedPlan}
                userData={formData}
                onPaymentSuccess={handlePayment}
                onPaymentCancel={handlePaymentCancel}
                isLoading={isLoading}
              />
            </div>
          )}

          {/* Payment Success Screen */}
          {currentStep === 3 && paymentSuccess && (
            <div className="max-w-md mx-auto">
              <Card className="border-border">
                <CardContent className="pt-6 text-center">
                  <div className="mb-6">
                    <div className="relative w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                      <div className="absolute -top-1 -right-1 bg-primary rounded-full p-1">
                        <User className="h-3 w-3 text-primary-foreground" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">Account Created Successfully!</h2>
                    <p className="text-muted-foreground">
                      🎉 Welcome to ResumeAI! Your account has been created and your subscription is now active.
                    </p>
                  </div>
                  
                  <div className="bg-muted/50 rounded-lg p-4 mb-6 text-left">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Account Details:</span>
                    </div>
                    <div className="text-sm space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name:</span>
                        <span className="font-medium">{formData.firstName} {formData.lastName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Email:</span>
                        <span className="font-medium">{formData.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Plan:</span>
                        <span className="font-medium">{SUBSCRIPTION_PLANS[selectedPlan].name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-medium">{formatPrice(SUBSCRIPTION_PLANS[selectedPlan].price)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <span className="font-medium text-green-600">Active</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-sm text-muted-foreground">
                      <p>Redirecting you to the resume builder...</p>
                      <div className="w-full bg-muted rounded-full h-2 mt-2">
                        <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
                      </div>
                    </div>
                    
                    <Button asChild className="w-full">
                      <a href="/builder">Go to Resume Builder</a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
