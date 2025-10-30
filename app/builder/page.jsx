"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, FileText, ArrowRight, Moon, Sun } from "lucide-react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { useTheme } from "next-themes"


// Theme Toggle Component
const ThemeToggle = () => {
  const { theme, setTheme } = useTheme()
  
  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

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

// Minimal Navbar Component
const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-all duration-500">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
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

          {/* Progress Steps */}
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center gap-2 text-sm text-foreground">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 hover:scale-110">
                1
              </div>
              <span>Choose Template</span>
            </div>
            <div className="w-8 h-px bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs transition-all duration-300">
                2
              </div>
              <span>Fill Details</span>
            </div>
            <div className="w-8 h-px bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs transition-all duration-300">
                3
              </div>
              <span>Preview</span>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-2">
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {/* Sign In Button - Hidden on small screens */}
            <Link 
              href="/auth/signin" 
              className="hidden md:inline-block px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 rounded-md transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}

const resumeThemes = [
  {
    id: "classic",
    name: "Classic Executive",
    description: "Traditional format ideal for corporate and executive positions",
    preview: "/classic-executive-resume-template-with-traditional.jpg",
    color: "gray",
    popular: true,
  },
  {
    id: "creative",
    name: "Creative Designer",
    description: "Eye-catching design for creative professionals and designers",
    preview: "/creative.jpg",
    color: "purple",
    popular: false,
  },
  {
    id: "minimal",
    name: "Minimal Clean",
    description: "Simple and elegant layout that focuses on content",
    preview: "/minimal-clean-resume-template-with-simple-layout.jpg",
    color: "green",
    popular: false,
  },
  {
    id: "modern",
    name: "Modern Professional",
    description: "Clean typography with modern design elements",
    preview: "/modern-professional-resume-template-with-clean-typ.jpg",
    color: "blue",
    popular: true,
  },
  {
    id: "academic",
    name: "Academic Scholar",
    description: "Detailed format perfect for academic and research positions",
    preview: "/academic-scholar-resume-template-with-detailed-sec.jpg",
    color: "indigo",
    popular: false,
  },
  {
    id: "startup",
    name: "Startup Ready",
    description: "Modern design ideal for tech startups and innovative companies",
    preview: "/startup-ready-resume-template-with-modern-design.jpg",
    color: "orange",
    popular: false,
  },
]

export default function ThemeSelectionPage() {
  const [selectedTheme, setSelectedTheme] = useState(null)

  const handleThemeSelect = (themeId) => {
    setSelectedTheme(themeId)
  }

  const handleContinue = () => {
    if (selectedTheme) {
      // Navigate to form page with selected theme
      window.location.href = `/builder/form?theme=${selectedTheme}`
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden transition-colors duration-300">
      {/* Navigation */}
      <Navigation showBackButton={true} backUrl="/" title="Choose Template" />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl font-bold text-foreground mb-4">Choose Your Resume Template</h1>
          <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
            Select a professional template that matches your industry and personal style. You can customize colors and
            fonts later.
          </p>
        </div>

        {/* Theme Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {resumeThemes.map((theme, index) => (
            <Card
              key={theme.id}
              className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg animate-fade-in ${
                selectedTheme === theme.id ? "ring-2 ring-blue-500 border-blue-500" : "border-border hover:border-blue-300"
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => handleThemeSelect(theme.id)}
            >
              <CardHeader className="pb-4">
                <div className="relative">
                  <div className="w-full h-64 rounded-lg overflow-hidden">
                    <img
                      src={theme.preview || "/placeholder.svg"}
                      alt={`${theme.name} template preview`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        // Fallback to placeholder if image fails to load
                        e.target.src = "/placeholder.svg"
                      }}
                    />
                  </div>
                  {selectedTheme === theme.id && (
                    <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1 transition-all duration-300 transform scale-110">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                  )}
                  {theme.popular && (
                    <Badge className="absolute top-2 left-2 bg-green-500 text-white transition-all duration-300 hover:scale-105">
                      Popular
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <CardTitle className="text-lg mb-2">{theme.name}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">{theme.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Continue Button */}
        <div className="flex justify-center">
          <Button 
            size="lg" 
            className="px-8 py-6 text-lg transition-all duration-300 hover:scale-105" 
            disabled={!selectedTheme} 
            onClick={handleContinue}
          >
            Continue with Selected Template
            <ArrowRight className="ml-2 h-5 w-5 transition-all duration-300 group-hover:translate-x-1" />
          </Button>
        </div>

        {/* Help Text */}
        <div className="text-center mt-8 animate-fade-in">
          <p className="text-sm text-muted-foreground">
            Don't worry, you can change the template later or customize colors and fonts
          </p>
        </div>
      </main>
    </div>
  )
}