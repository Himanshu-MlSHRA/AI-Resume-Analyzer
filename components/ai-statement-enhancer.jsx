"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { 
  Sparkles, 
  RefreshCw, 
  Copy, 
  Check, 
  X,
  Lightbulb,
  Zap,
  Target
} from "lucide-react"

export function AIStatementEnhancer({ 
  initialText = "", 
  fieldType = "description", 
  context = {}, 
  onEnhance, 
  onClose,
  placeholder = "Enter your text to enhance..."
}) {
  const [text, setText] = useState(initialText)
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [suggestions, setSuggestions] = useState(null)
  const [error, setError] = useState(null)
  const [copiedIndex, setCopiedIndex] = useState(null)

  const enhanceText = async () => {
    if (!text.trim()) {
      setError("Please enter some text to enhance")
      return
    }

    setIsEnhancing(true)
    setError(null)

    try {
      const response = await fetch("/api/enhance-statement", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: text.trim(),
          fieldType,
          context: {
            jobTitle: context.jobTitle || "General",
            industry: context.industry || "General",
            experienceLevel: context.experienceLevel || "mid",
            ...context
          }
        }),
      })

      if (!response.ok) {
        let errorMessage = "Enhancement failed"
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch (e) {
          errorMessage = `Server error: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      
      // Validate response data
      if (!data.success || !data.data) {
        throw new Error("Invalid response from server")
      }
      
      setSuggestions(data.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsEnhancing(false)
    }
  }

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (err) {
      console.error('Failed to copy text:', err)
    }
  }

  const applySuggestion = (suggestion) => {
    if (onEnhance) {
      onEnhance(suggestion)
    }
    onClose?.()
  }

  const getFieldTypeIcon = (type) => {
    switch (type) {
      case 'summary': return <Target className="h-4 w-4" />
      case 'experience': return <Zap className="h-4 w-4" />
      case 'education': return <Lightbulb className="h-4 w-4" />
      case 'skills': return <Sparkles className="h-4 w-4" />
      default: return <Sparkles className="h-4 w-4" />
    }
  }

  const getFieldTypeTitle = (type) => {
    switch (type) {
      case 'summary': return 'Professional Summary'
      case 'experience': return 'Work Experience'
      case 'education': return 'Education'
      case 'skills': return 'Skills'
      case 'achievements': return 'Achievements'
      case 'projects': return 'Projects'
      default: return 'Content'
    }
  }

  return (
    <Card className="border-border max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getFieldTypeIcon(fieldType)}
          AI Statement Enhancer
        </CardTitle>
        <CardDescription>
          Enhance your {getFieldTypeTitle(fieldType).toLowerCase()} with AI-powered suggestions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Your {getFieldTypeTitle(fieldType)}
            </label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={placeholder}
              className="min-h-[120px]"
              rows={4}
            />
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <Button 
            onClick={enhanceText} 
            disabled={isEnhancing || !text.trim()}
            className="w-full"
            size="lg"
          >
            {isEnhancing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Enhancing with AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Enhance with AI
              </>
            )}
          </Button>
        </div>

        {/* Suggestions Section */}
        {suggestions && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">AI Suggestions</h3>
              <Badge variant="outline" className="text-xs">
                Powered by Perplexity AI
              </Badge>
            </div>

            {/* Analysis */}
            {suggestions.analysis && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="text-sm font-medium text-foreground mb-2">Analysis</h4>
                <p className="text-sm text-muted-foreground">{suggestions.analysis}</p>
              </div>
            )}

            {/* Enhanced Versions */}
            {suggestions.enhancedVersions && suggestions.enhancedVersions.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Enhanced Versions</h4>
                {suggestions.enhancedVersions.map((version, index) => (
                  <Card key={index} className="border-border">
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <p className="text-sm text-foreground">{version}</p>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(version, index)}
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check className="h-3 w-3 mr-1" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 mr-1" />
                                Copy
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => applySuggestion(version)}
                          >
                            Use This
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Key Improvements */}
            {suggestions.keyImprovements && suggestions.keyImprovements.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Key Improvements</h4>
                <div className="grid gap-2">
                  {suggestions.keyImprovements.map((improvement, index) => (
                    <div key={index} className="flex items-start gap-2 p-3 bg-accent/5 border border-accent/20 rounded-lg">
                      <Lightbulb className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground">{improvement}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Keywords to Include */}
            {suggestions.keywords && suggestions.keywords.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Keywords to Include</h4>
                <div className="flex flex-wrap gap-2">
                  {suggestions.keywords.map((keyword, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Verbs */}
            {suggestions.actionVerbs && suggestions.actionVerbs.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Powerful Action Verbs</h4>
                <div className="flex flex-wrap gap-2">
                  {suggestions.actionVerbs.map((verb, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {verb}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
          {suggestions && (
            <Button onClick={() => setSuggestions(null)} variant="ghost">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
