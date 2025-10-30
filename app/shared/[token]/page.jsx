"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Download, Share2, Eye, FileText, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ResumePreview } from "@/components/resume-preview"
import PDFGenerator from "@/lib/pdf-generator"

export default function SharedResumePage({ params }) {
  const [resumeData, setResumeData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  useEffect(() => {
    const fetchSharedResume = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/shared-resume/${params.token}`)
        
        if (!response.ok) {
          if (response.status === 404) {
            setError('Resume not found or link has expired')
          } else {
            setError('Failed to load resume')
          }
          return
        }

        const data = await response.json()
        setResumeData(data.resume)
      } catch (err) {
        console.error('Error fetching shared resume:', err)
        setError('Failed to load resume')
      } finally {
        setLoading(false)
      }
    }

    if (params.token) {
      fetchSharedResume()
    }
  }, [params.token])

  const handleDownload = async () => {
    if (!resumeData) return
    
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
      console.error('Error downloading PDF:', error)
      alert('Failed to download PDF. Please try again.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${resumeData.personal.firstName} ${resumeData.personal.lastName} - Resume`,
          text: 'Check out this resume!',
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        alert('Link copied to clipboard!')
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-border max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Loading Resume</h2>
            <p className="text-muted-foreground">Please wait while we load the resume...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !resumeData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-border max-w-md">
          <CardContent className="pt-6 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Resume Not Found</h2>
            <p className="text-muted-foreground mb-4">{error || 'The resume you are looking for could not be found.'}</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2 group transition-all duration-300 hover:scale-105">
                <div className="relative">
                  <FileText className="h-7 w-7 text-primary transition-all duration-500 group-hover:rotate-12" />
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-md opacity-50 group-hover:opacity-70 -z-10 transition-all duration-300" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  ResumeAI
                </span>
              </Link>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Eye className="h-3 w-3 mr-1" />
                Public Resume
              </Badge>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button onClick={handleDownload} disabled={isGeneratingPDF} size="sm">
                {isGeneratingPDF ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
              <Button onClick={handleShare} variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Resume Content */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="max-w-4xl mx-auto">
          {/* Resume Info */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {resumeData.personal.firstName} {resumeData.personal.lastName}
            </h1>
            <p className="text-muted-foreground">
              {resumeData.title} • {resumeData.theme.charAt(0).toUpperCase() + resumeData.theme.slice(1)} Template
            </p>
          </div>

          {/* Resume Preview - Uses the same template as the builder */}
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <ResumePreview data={resumeData} theme={resumeData.theme} />
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <p>This resume was created with ResumeAI • <Link href="/" className="text-primary hover:underline">Create your own resume</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
