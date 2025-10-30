"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  TrendingUp, 
  Target, 
  Lightbulb, 
  Users,
  DollarSign,
  BarChart3,
  ArrowRight,
  Star
} from "lucide-react"

export function CareerInsights({ resumeData }) {
  const [careerInsights, setCareerInsights] = useState([])
  const [marketInsights, setMarketInsights] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const analyzeCareerInsights = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          resumeData, 
          requestType: "career-insights" 
        }),
      })

      if (!response.ok) {
        throw new Error("Analysis failed")
      }

      const data = await response.json()
      setCareerInsights(data.careerInsights || [])
      setMarketInsights(data.marketInsights || [])
    } catch (err) {
      console.error("Career insights error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (resumeData && resumeData.skills && resumeData.skills.length > 0) {
      analyzeCareerInsights()
    }
  }, [resumeData])

  const getInsightIcon = (type) => {
    switch (type) {
      case "career_progression":
        return <TrendingUp className="h-5 w-5 text-accent" />
      case "skill_development":
        return <Target className="h-5 w-5 text-accent" />
      case "experience_level":
        return <Users className="h-5 w-5 text-accent" />
      default:
        return <Lightbulb className="h-5 w-5 text-accent" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Career Insights Header */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-accent" />
            Career Development Insights
          </CardTitle>
          <CardDescription>
            Personalized career guidance based on your skills and experience
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={analyzeCareerInsights} disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <div className="animate-spin mr-2">
                  <TrendingUp className="h-4 w-4" />
                </div>
                Analyzing Career Path...
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4 mr-2" />
                Get Career Insights
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Career Insights */}
      {careerInsights.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Star className="h-5 w-5 text-accent" />
            Your Career Insights
          </h3>
          
          <div className="grid gap-4">
            {careerInsights.map((insight, index) => (
              <Card key={index} className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getInsightIcon(insight.type)}
                    {insight.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-foreground">{insight.content}</p>
                    
                    {insight.suggestions && insight.suggestions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Action Items:</h4>
                        <ul className="space-y-2">
                          {insight.suggestions.map((suggestion, suggestionIndex) => (
                            <li key={suggestionIndex} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <ArrowRight className="h-3 w-3 text-accent mt-0.5 flex-shrink-0" />
                              {suggestion}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Market Insights */}
      {marketInsights.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-accent" />
            Market Intelligence
          </h3>
          
          <div className="grid gap-4">
            {marketInsights.map((insight, index) => (
              <Card key={index} className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-accent" />
                    {insight.jobTitle} Market Data
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-accent/5 rounded-lg">
                      <div className="text-2xl font-bold text-accent">{insight.matchScore}%</div>
                      <div className="text-xs text-muted-foreground">Match Score</div>
                    </div>
                    
                    <div className="text-center p-3 bg-accent/5 rounded-lg">
                      <div className="text-lg font-bold text-foreground">{insight.salaryRange}</div>
                      <div className="text-xs text-muted-foreground">Salary Range</div>
                    </div>
                    
                    <div className="text-center p-3 bg-accent/5 rounded-lg">
                      <div className="text-sm font-medium text-foreground">{insight.industries}</div>
                      <div className="text-xs text-muted-foreground">Industries</div>
                    </div>
                    
                    <div className="text-center p-3 bg-accent/5 rounded-lg">
                      <div className="text-xs text-foreground">
                        {insight.inDemandSkills.join(', ')}
                      </div>
                      <div className="text-xs text-muted-foreground">Hot Skills</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && careerInsights.length === 0 && marketInsights.length === 0 && resumeData.skills && resumeData.skills.length > 0 && (
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Career Insights Yet</h3>
              <p className="text-muted-foreground mb-4">
                Add more experience and skills to get personalized career guidance
              </p>
              <Button onClick={analyzeCareerInsights} variant="outline">
                <TrendingUp className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Skills */}
      {(!resumeData.skills || resumeData.skills.length === 0) && (
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Add Skills First</h3>
              <p className="text-muted-foreground">
                Add skills and experience to your resume to get career insights
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
