"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, FileText, Sparkles, Users, ArrowRight, Loader2, Moon, Sun, Star, Award } from "lucide-react"
import Link from "next/link"
import { useState, useEffect, useCallback, memo, useRef } from "react"
import { Navigation } from "@/components/navigation"
import { useTheme } from "next-themes"

// Cache management
const CACHE_DURATION = 1000 * 60 * 5
const suggestionCache = {}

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

// API Manager
class APIManager {
  constructor() {
    this.pendingRequests = new Map()
  }

  async fetchSuggestion(text) {
    const cacheKey = text.toLowerCase().trim()
    
    const cached = suggestionCache[cacheKey]
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return { suggestion: cached.suggestion }
    }

    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey)
    }

    const requestPromise = this.makeRequest(text, cacheKey)
    this.pendingRequests.set(cacheKey, requestPromise)

    try {
      const result = await requestPromise
      return result
    } finally {
      this.pendingRequests.delete(cacheKey)
    }
  }

}

const apiManager = new APIManager()

// Enhanced AI Suggestion Component
const AISuggestion = memo(({ text, delay = 0, showLabel = true }) => {
  const [suggestion, setSuggestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isVisible, setIsVisible] = useState(false)
  const isMounted = useRef(true)
  const timeoutRef = useRef()

  const fetchAISuggestion = useCallback(async () => {
    if (!text?.trim()) return

    setLoading(true)
    setError(null)

    try {
      await new Promise(resolve => {
        timeoutRef.current = setTimeout(resolve, delay)
      })

      if (!isMounted.current) return

      const data = await apiManager.fetchSuggestion(text)
      
      if (isMounted.current) {
        if (data.error) {
          setError(data.error)
        } else {
          setSuggestion(data.suggestion)
        }
        setIsVisible(true)
      }
    } catch (err) {
      if (isMounted.current) {
        setError('Failed to fetch suggestion')
      }
    } finally {
      if (isMounted.current) {
        setLoading(false)
      }
    }
  }, [text, delay])

  useEffect(() => {
    isMounted.current = true
    fetchAISuggestion()

    return () => {
      isMounted.current = false
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [fetchAISuggestion])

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
          <Loader2 className="h-3 w-3 animate-spin" />
          <span className="animate-pulse">Generating AI suggestion...</span>
        </div>
      ) : error ? (
        <p className="text-sm text-destructive animate-fade-in">{error}</p>
      ) : (
        <p className="text-sm leading-relaxed animate-fade-in">{suggestion}</p>
      )}
    </div>
  )
})

AISuggestion.displayName = 'AISuggestion'

// Theme Toggle Button Component (Note: This is not used in the main page, theme toggle is in Navigation component)
const ThemeToggle = ({ theme, toggleTheme }) => {
  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-yellow-400 transition-all duration-300 transform hover:rotate-12" />
      ) : (
        <Moon className="h-5 w-5 text-gray-600 transition-all duration-300 transform hover:-rotate-12" />
      )}
    </button>
  )
}

// Navigation Links Component
const NavigationLinks = () => {
  return (
    <nav className="hidden md:flex items-center gap-6" aria-label="Main Navigation">
      <a href="#features" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 hover:scale-105">
        Features
      </a>
      <a href="#how-it-works" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 hover:scale-105">
        How It Works
      </a>
      <a href="#testimonials" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 hover:scale-105">
        Reviews
      </a>
    </nav>
  )
}

// Constants
const features = [
  {
    icon: FileText,
    title: "Multiple Templates",
    description: "Choose from professionally designed resume templates that match your industry",
    aiPrompt: "Explain benefits of using professional resume templates for job applications in simple terms",
  },
  {
    icon: Sparkles,
    title: "AI Analysis",
    description: "Get intelligent suggestions to improve content, grammar, and formatting",
    aiPrompt: "How does AI help improve resume quality and job application success in simple words",
  },
  {
    icon: CheckCircle,
    title: "Real-time Preview",
    description: "See your resume update instantly as you make changes with live preview",
    aiPrompt: "Why is real-time preview important when creating a resume explain simply",
  },
]

const steps = [
  {
    number: "1",
    title: "Choose Template",
    description: "Select from our collection of professional resume templates designed for different industries",
    aiPrompt: "Tips for choosing the right resume template in simple language",
    icon: FileText
  },
  {
    number: "2",
    title: "Fill Information",
    description: "Complete our guided form with your personal details, experience, and skills",
    aiPrompt: "Best practices for filling resume information effectively in simple terms",
    icon: Users
  },
  {
    number: "3",
    title: "Preview & Edit",
    description: "See your resume come to life with real-time preview and make adjustments as needed",
    aiPrompt: "How to review and edit your resume effectively explained simply",
    icon: CheckCircle
  },
  {
    number: "4",
    title: "AI Enhancement",
    description: "Get AI-powered suggestions to improve content, fix grammar, and optimize formatting",
    aiPrompt: "How AI enhancement makes resumes better in simple words",
    icon: Sparkles
  },
]

const testimonials = [
  {
    quote: "The AI suggestions were incredibly helpful. I got 3 interview calls within a week of updating my resume!",
    name: "Sarah Johnson",
    role: "Marketing Manager",
    rating: 5,
    aiPrompt: "Why this testimonial shows resume success",
  },
  {
    quote: "The templates are professional and the AI analysis helped me highlight my achievements better.",
    name: "Michael Chen",
    role: "Software Engineer",
    rating: 5,
    aiPrompt: "Key takeaway from this user experience",
  },
  {
    quote: "Easy to use and the real-time preview saved me so much time. Highly recommend!",
    name: "Emily Rodriguez",
    role: "UX Designer",
    rating: 5,
    aiPrompt: "What makes this user review valuable",
  },
]

// Stats Component
const StatsSection = () => {
  const stats = [
    { number: "50K+", label: "Resumes Created", icon: FileText },
    { number: "95%", label: "Success Rate", icon: Sparkles },
    { number: "24/7", label: "AI Support", icon: CheckCircle },
    { number: "100+", label: "Templates", icon: Users },
  ]

  return (
    <section className="py-20 px-4 relative overflow-hidden">
      <div className="container mx-auto max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="text-center group hover:scale-105 transition-transform duration-300 animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors duration-500">
                <stat.icon className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-pulse" />
              </div>
              <h3 className="text-3xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {stat.number}
              </h3>
              <p className="text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Main Component
export default function HomePage() {
  const [showAISuggestions, setShowAISuggestions] = useState(false)

  // Load AI suggestions
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowAISuggestions(true)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden transition-colors duration-300">
      <AnimatedBackground />
      <FloatingElements />
      
      {/* Navigation */}
      <Navigation />
      
      {/* Navigation Links for Homepage */}
      <div className="container mx-auto px-4 py-2">
        <div className="flex justify-center">
          <NavigationLinks />
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-20 px-4 relative">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge variant="secondary" className="mb-6 animate-fade-in-up bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            <Sparkles className="h-4 w-4 mr-2 animate-pulse" aria-hidden="true" />
            AI-Powered Resume Builder
          </Badge>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in-up">
            Build Your Perfect Resume with <span className="text-blue-600 dark:text-blue-400 animate-pulse">AI Intelligence</span>
          </h2>
          
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            Create professional resumes in minutes with our AI-powered builder. Get personalized suggestions, grammar
            corrections and formatting enhancements to land your dream job.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <Button size="lg" className="text-lg px-8 py-6 bg-blue-600 hover:bg-blue-700 transition-all duration-300 hover:scale-105" asChild>
              <Link href="/builder" aria-label="Get Started Free with Resume Builder">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </Button>
            
            <Button variant="outline" size="lg" className="text-lg px-8 py-6 text-blue-600 border-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300 hover:scale-105" asChild>
              <Link href="/Himanshu_Mishra_CV.pdf" aria-label="View Resume Examples">
                View Examples
              </Link>
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground mt-4 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            No credit card required • Free forever plan available
          </p>
          
          {showAISuggestions && (
            <div className="mt-8 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '400ms' }}>
              <AISuggestion 
                text="What makes a resume stand out to employers in 2024 - explain in simple terms"
                delay={100}
              />
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-gray-50 dark:bg-gray-900/30 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 animate-fade-in-up">Everything You Need to Succeed</h2>
            <p className="text-xl text-muted-foreground animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              Our comprehensive platform helps you create, analyze, and perfect your resume
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description, aiPrompt }, index) => (
              <Card 
                key={title} 
                className="border-border hover:shadow-lg transition-all duration-300 hover:scale-105 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-4 transition-all duration-300 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50">
                    <Icon className="h-6 w-6 text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-110" aria-hidden="true" />
                  </div>
                  <CardTitle className="transition-all duration-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                  {showAISuggestions && (
                    <AISuggestion 
                      text={aiPrompt} 
                      delay={index * 200}
                    />
                  )}
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 relative">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 animate-fade-in-up">Simple 4-Step Process</h2>
            <p className="text-xl text-muted-foreground animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              From template selection to AI analysis in just a few clicks
            </p>
            
            {showAISuggestions && (
              <div className="mt-6 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                <AISuggestion 
                  text="How to create an effective resume quickly - explain in simple easy language"
                  delay={300}
                />
              </div>
            )}
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {steps.map(({ number, title, description, aiPrompt }, index) => (
              <div 
                key={number} 
                className="flex gap-4 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold transition-all duration-300 hover:scale-110">
                  {number}
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold mb-2 transition-all duration-300 hover:text-blue-600 dark:hover:text-blue-400">{title}</h3>
                  <p className="text-muted-foreground">{description}</p>
                  
                  {showAISuggestions && (
                    <AISuggestion 
                      text={aiPrompt} 
                      delay={400 + (index * 100)}
                      showLabel={false}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-4 bg-gray-50 dark:bg-gray-900/30 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 animate-fade-in-up">Trusted by Job Seekers Worldwide</h2>
            <p className="text-xl text-muted-foreground animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              See what our users say about their experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map(({ quote, name, role, rating, aiPrompt }, index) => (
              <Card 
                key={name} 
                className="border-border transition-all duration-300 hover:scale-105 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-1 mb-4 text-yellow-400" role="img" aria-label={`${rating} star rating`}>
                    {[...Array(rating)].map((_, i) => (
                      <span key={i} className="transition-all duration-300 hover:scale-110">★</span>
                    ))}
                  </div>
                  
                  <p className="text-muted-foreground mb-4 italic transition-all duration-300 hover:text-foreground">"{quote}"</p>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-blue-200 dark:hover:bg-blue-900/50">
                      <Users className="h-5 w-5 text-blue-600 dark:text-blue-400 transition-all duration-300 hover:scale-110" aria-hidden="true" />
                    </div>
                    
                    <div>
                      <p className="font-semibold transition-all duration-300 hover:text-blue-600 dark:hover:text-blue-400">{name}</p>
                      <p className="text-sm text-muted-foreground">{role}</p>
                    </div>
                  </div>
                  
                  {showAISuggestions && (
                    <AISuggestion 
                      text={aiPrompt} 
                      delay={500 + (index * 100)}
                      showLabel={false}
                    />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          
          {showAISuggestions && (
            <div className="mt-8 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '800ms' }}>
              <AISuggestion 
                text="Why do successful job seekers use AI-powered resume builders - explain simply"
                delay={800}
              />
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <StatsSection />

      {/* CTA Section */}
      <section className="py-20 px-4 relative">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold mb-6 animate-fade-in-up">Ready to Build Your Perfect Resume?</h2>
          
          <p className="text-xl text-muted-foreground mb-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            Join thousands of job seekers who have successfully landed their dream jobs
          </p>
          
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 bg-blue-600 hover:bg-blue-700 transition-all duration-300 hover:scale-105 animate-fade-in-up" 
            style={{ animationDelay: '200ms' }}
            asChild
          >
            <Link href="/builder" aria-label="Start Building Your Resume">
              Start Building Now
              <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Button>
          
          {showAISuggestions && (
            <div className="mt-8 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <AISuggestion 
                text="Best tips for getting started with resume building today - provide simple actionable advice"
                delay={900}
              />
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/80 backdrop-blur-md py-12 px-4 transition-all duration-300">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="animate-fade-in-up">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-6 w-6 text-blue-600 transition-all duration-300 hover:scale-110" aria-hidden="true" />
                <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  ResumeAI
                </span>
              </div>
              
              <p className="text-muted-foreground text-sm">
                Build professional resumes with AI-powered suggestions and analysis.
              </p>
            </div>
            
            {['Product', 'Support', 'Company'].map((category, index) => (
              <div 
                key={category}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 100 + 100}ms` }}
              >
                <h4 className="font-semibold mb-4 transition-all duration-300 hover:text-blue-600 dark:hover:text-blue-400">{category}</h4>
                
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {[...Array(3)].map((_, i) => (
                    <li key={i}>
                      <Link 
                        href="#" 
                        className="hover:text-foreground transition-all duration-300 hover:translate-x-1 block"
                      >
                        {category} Link {i + 1}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground animate-fade-in-up">
            <p>&copy; {new Date().getFullYear()} ResumeAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}