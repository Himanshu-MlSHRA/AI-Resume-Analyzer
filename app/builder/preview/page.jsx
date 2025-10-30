"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Download, Share2, Sparkles, Eye, Edit, FileText, Moon, Sun, X, Users, CheckCircle, Star, Award } from "lucide-react"
import Link from "next/link"
import { ResumePreview } from "@/components/resume-preview"
import { AIAnalysis } from "@/components/ai-analysis"
import { ATSAnalyzer } from "@/components/ats-analyzer"
import { CareerPivotAnalyzer } from "@/components/career-pivot-analyzer"
import { useTheme } from "next-themes"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/components/auth-provider"
import PDFGenerator from "@/lib/pdf-generator"

// Animated Background Component
const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5 dark:from-primary/10 dark:via-background dark:to-accent/10" />
      
      {/* Animated gradient orbs */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 dark:bg-primary/30 rounded-full blur-3xl animate-float" />
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/20 dark:bg-accent/30 rounded-full blur-3xl animate-float-delayed" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 dark:bg-primary/20 rounded-full blur-3xl animate-pulse" />
      
      {/* Grid pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-5 dark:opacity-10" />
      
      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary/40 rounded-full animate-float-random"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${10 + Math.random() * 20}s`
            }}
          />
        ))}
      </div>
    </div>
  )
}

// Floating Elements
const FloatingElements = () => {
  return (
    <>
      <div className="fixed top-20 right-10 text-primary/20 dark:text-primary/30 hidden lg:block animate-float">
        <FileText size={60} />
      </div>
      <div className="fixed bottom-20 left-10 text-accent/20 dark:text-accent/30 hidden lg:block animate-float-delayed">
        <Sparkles size={50} />
      </div>
      <div className="fixed top-1/3 right-20 text-primary/10 dark:text-primary/20 hidden xl:block animate-spin-slow">
        <Star size={40} />
      </div>
      <div className="fixed bottom-1/3 left-20 text-accent/10 dark:text-accent/20 hidden xl:block animate-spin-slow-reverse">
        <Award size={40} />
      </div>
    </>
  )
}

// Theme Toggle Button Component
const ThemeToggle = () => {
  const { theme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-yellow-400 transition-all duration-300 transform hover:rotate-12" />
      ) : (
        <Moon className="h-5 w-5 text-gray-600 transition-all duration-300 transform hover:-rotate-12" />
      )}
    </Button>
  )
}

// Minimal Navbar Component for Preview Page
const PreviewNavbar = ({ isAuthenticated }) => {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40 transition-all duration-500">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo with Home Link */}
          <Link 
            href="/" 
            className="flex items-center space-x-2 group transition-all duration-300 hover:scale-105"
            aria-label="Go to homepage"
          >
            <div className="relative">
              <FileText className="h-7 w-7 text-primary transition-all duration-500 group-hover:rotate-12" />
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md opacity-50 group-hover:opacity-70 -z-10 transition-all duration-300" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ResumeAI
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Main Navigation">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs">
                1
              </div>
              <span>Choose Template</span>
            </div>
            <div className="w-8 h-px bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs">
                2
              </div>
              <span>Fill Details</span>
            </div>
            <div className="w-8 h-px bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <div className="w-6 h-6 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-xs font-bold">
                3
              </div>
              <span>Preview</span>
            </div>
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-2">
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {/* Sign In Button */}
            {!isAuthenticated && (
              <Button variant="outline" size="sm" asChild className="transition-all duration-300 hover:scale-105">
                <Link href="/auth/signin">Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

// Enhanced AI Suggestion Component
const AISuggestion = ({ text, delay = 0, showLabel = true }) => {
  const [suggestion, setSuggestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!text?.trim()) return

    setLoading(true)
    setError(null)

    // Simulate API call with timeout
    const timer = setTimeout(() => {
      try {
        // Mock AI response based on the prompt
        const mockResponses = {
          "resume tips": "Focus on quantifiable achievements rather than responsibilities. Use action verbs and tailor your resume to each job application.",
          "improve resume": "Consider adding more metrics to quantify your achievements. For example, 'Increased sales by 20%' is more impactful than 'Responsible for sales'.",
          "ats optimization": "Use standard section headings and include keywords from the job description. Avoid graphics and complex formatting that might not parse well.",
          "general advice": "Keep your resume to one page if you have less than 10 years of experience. Use a clean, professional layout with consistent formatting."
        }
        
        // Find the best matching prompt
        const matchedPrompt = Object.keys(mockResponses).find(key => 
          text.toLowerCase().includes(key)
        ) || "general advice"
        
        setSuggestion(mockResponses[matchedPrompt])
        setIsVisible(true)
      } catch (err) {
        setError('Failed to fetch suggestion')
      } finally {
        setLoading(false)
      }
    }, 1000 + delay)

    return () => clearTimeout(timer)
  }, [text, delay])

  if (!text?.trim()) return null

  return (
    <div className={`mt-2 p-3 bg-gradient-to-r from-muted/50 to-muted/30 dark:from-muted/30 dark:to-muted/20 rounded-lg border border-border/50 backdrop-blur-sm transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
      {showLabel && (
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-4 w-4 text-accent animate-spin-slow" />
          <span className="text-sm font-medium bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI Insight
          </span>
        </div>
      )}
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="animate-pulse">Generating AI suggestion...</span>
        </div>
      ) : error ? (
        <p className="text-sm text-destructive animate-fade-in">{error}</p>
      ) : (
        <p className="text-sm leading-relaxed animate-fade-in">{suggestion}</p>
      )}
    </div>
  )
}

export default function PreviewPage() {
  const [resumeData, setResumeData] = useState(null)
  const [selectedTheme, setSelectedTheme] = useState("modern")
  const [showAIAnalysis, setShowAIAnalysis] = useState(false)
  const [showSignInPrompt, setShowSignInPrompt] = useState(false)
  const { theme, setTheme } = useTheme()
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const { isAuthenticated, isLoading: authLoading } = useAuth()

  useEffect(() => {
    // Enable smooth scrolling
    document.documentElement.style.scrollBehavior = 'smooth'
    
    // Load resume data from localStorage
    const savedData = localStorage.getItem("resumeData")
    if (savedData) {
      const parsedData = JSON.parse(savedData)
      setResumeData(parsedData)
      
      // Use theme from resume data if available
      if (parsedData.theme) {
        setSelectedTheme(parsedData.theme)
      }
    }

    // Get selected theme from URL params as fallback
    const urlParams = new URLSearchParams(window.location.search)
    const themeFromUrl = urlParams.get("theme")
    if (themeFromUrl && !savedData) {
      setSelectedTheme(themeFromUrl)
    }

    // Show sign in prompt if not signed in and hasn't been dismissed
    const dismissedPrompt = sessionStorage.getItem("dismissedSignInPrompt")
    if (!isAuthenticated && !dismissedPrompt && !authLoading) {
      // Small delay to allow page to load first
      setTimeout(() => setShowSignInPrompt(true), 1500)
    }

    return () => {
      document.documentElement.style.scrollBehavior = 'auto'
    }
  }, [isAuthenticated, authLoading])

  const handleAIAnalysis = () => {
    if (!isAuthenticated) {
      setShowSignInPrompt(true)
      return
    }
    setShowAIAnalysis(true)
  }

  const handleDownload = async () => {
    if (!isAuthenticated) {
      setShowSignInPrompt(true)
      return
    }
    
    setIsGeneratingPDF(true)
    
    try {
      // Generate PDF using the same template as preview
      const pdfBlob = await PDFGenerator.generatePDF(resumeData, resumeData.theme || 'modern')
      
      // Create download link
      const url = URL.createObjectURL(pdfBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${resumeData.title || 'resume'}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF. Please try again.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleShare = async () => {
    if (!isAuthenticated) {
      setShowSignInPrompt(true)
      return
    }
    
    try {
      // First, save the resume to get an ID
      const token = localStorage.getItem('authToken')
      if (!token) {
        throw new Error('Authentication required')
      }

      // Create or update resume
      const response = await fetch('/api/resumes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resumeData)
      })

      if (!response.ok) {
        throw new Error('Failed to save resume')
      }

      const { resume } = await response.json()

      // Generate share link
      const shareResponse = await fetch('/api/share-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          resumeId: resume._id
        })
      })

      if (!shareResponse.ok) {
        throw new Error('Failed to create share link')
      }

      const { shareUrl } = await shareResponse.json()

      if (navigator.share) {
        // Use Web Share API if available
        await navigator.share({
          title: `${resumeData.personal.firstName} ${resumeData.personal.lastName} - Resume`,
          text: 'Check out my resume!',
          url: shareUrl,
        })
      } else {
        // Fallback: copy URL to clipboard
        await navigator.clipboard.writeText(shareUrl)
        alert('Share link copied to clipboard!')
      }
    } catch (error) {
      console.error('Error sharing:', error)
      alert('Failed to create share link. Please try again.')
    }
  }

  const dismissSignInPrompt = (permanent = false) => {
    setShowSignInPrompt(false)
    if (permanent) {
      sessionStorage.setItem("dismissedSignInPrompt", "true")
    }
  }

  if (!resumeData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-border max-w-md">
          <CardContent className="pt-6 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No Resume Data Found</h2>
            <p className="text-muted-foreground mb-4">Please complete the resume form first to see your preview.</p>
            <Link href="/builder/form">
              <Button>Go to Form</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden transition-colors duration-300">
      <AnimatedBackground />
      <FloatingElements />
      
      {/* Navigation */}
      <Navigation showBackButton={true} backUrl="/builder/form" title="Preview Resume" />

      {/* Sign In Prompt Modal */}
      {showSignInPrompt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md border-border relative animate-fade-in-up">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={() => dismissSignInPrompt(true)}
            >
              <X className="h-4 w-4" />
            </Button>
            <CardHeader>
              <CardTitle className="text-lg">Sign In for Full Access</CardTitle>
              <CardDescription>
                Create an account to unlock all features including AI analysis, downloads, and sharing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full" asChild>
                <Link href="/auth/signin">Sign In / Register</Link>
              </Button>
              <Button variant="outline" className="w-full" onClick={() => dismissSignInPrompt(false)}>
                Maybe Later
              </Button>
              <Button variant="ghost" size="sm" className="w-full" onClick={() => dismissSignInPrompt(true)}>
                Don't Show Again
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {showAIAnalysis ? (
          // AI Analysis View
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <Button variant="ghost" onClick={() => setShowAIAnalysis(false)} className="mb-4 transition-all duration-300 hover:scale-105">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Preview
              </Button>
              <h1 className="text-3xl font-bold text-foreground mb-2">AI Resume Analysis</h1>
              <p className="text-muted-foreground">Get intelligent feedback and suggestions to improve your resume</p>
            </div>
            <AIAnalysis resumeData={resumeData} onClose={() => setShowAIAnalysis(false)} />
            <div className="mt-8">
              <ATSAnalyzer resumeData={resumeData} />
            </div>
            <div className="mt-8">
              <CareerPivotAnalyzer resumeData={resumeData} />
            </div>
          </div>
        ) : (
          // Preview View
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Resume Preview */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                <Badge variant="secondary" className="mb-4 animate-fade-in-up bg-primary/10 text-primary">
                  <Sparkles className="h-3 w-3 mr-1 animate-pulse" />
                  Preview Mode
                </Badge>
                <h1 className="text-3xl font-bold text-foreground mb-2 animate-fade-in-up">Resume Preview</h1>
                <p className="text-muted-foreground animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                  Review your resume and make any final adjustments before downloading
                </p>
              </div>

              <div className="bg-white shadow-lg rounded-lg overflow-hidden animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                <ResumePreview data={resumeData} theme={selectedTheme} />
              </div>
            </div>

            {/* Actions Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Actions Card */}
              <Card className="border-border animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Actions
                  </CardTitle>
                  <CardDescription>Download, share, or get AI feedback on your resume</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    onClick={handleDownload} 
                    className="w-full transition-all duration-300 hover:scale-105" 
                    size="lg"
                    disabled={isGeneratingPDF}
                  >
                    {isGeneratingPDF ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent mr-2" />
                        Generating PDF...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                      </>
                    )}
                  </Button>
                  <Button onClick={handleShare} variant="outline" className="w-full bg-transparent transition-all duration-300 hover:scale-105">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Resume
                  </Button>
                  <Button onClick={handleAIAnalysis} variant="secondary" className="w-full transition-all duration-300 hover:scale-105">
                    <Sparkles className="h-4 w-4 mr-2" />
                    ReAnalyze
                  </Button>
                  <Link href="/builder/form">
                    <Button variant="ghost" className="w-full transition-all duration-300 hover:scale-105">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Resume
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Sign In Prompt */}
              {!isAuthenticated && (
                <Card className="border-accent bg-accent/5 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                  <CardHeader>
                    <CardTitle className="text-accent">Sign In Required</CardTitle>
                    <CardDescription>
                      Sign in to access premium features like AI analysis, downloads, and sharing
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full transition-all duration-300 hover:scale-105" asChild>
                      <Link href="/auth/signin">Sign In Now</Link>
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                      Free account • No credit card required
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* AI Tips Card */}
              <Card className="border-border animate-fade-in-up" style={{ animationDelay: '500ms' }}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="h-5 w-5 text-accent animate-pulse" />
                    AI-Powered Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <AISuggestion text="resume tips" delay={600} />
                  <AISuggestion text="ats optimization" delay={800} />
                  <AISuggestion text="improve resume" delay={1000} />
                </CardContent>
              </Card>

              {/* Stats Card */}
              <Card className="border-border animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                <CardHeader>
                  <CardTitle className="text-lg">Why It Matters</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-bold text-primary">50%</div>
                    <div className="text-xs text-muted-foreground">More Interviews</div>
                  </div>
                  <div className="p-3 bg-accent/5 rounded-lg">
                    <div className="text-2xl font-bold text-accent">2x</div>
                    <div className="text-xs text-muted-foreground">Faster Hiring</div>
                  </div>
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-bold text-primary">75%</div>
                    <div className="text-xs text-muted-foreground">ATS Success</div>
                  </div>
                  <div className="p-3 bg-accent/5 rounded-lg">
                    <div className="text-2xl font-bold text-accent">30%</div>
                    <div className="text-xs text-muted-foreground">Higher Response</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}