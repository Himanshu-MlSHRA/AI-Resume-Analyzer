"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  CheckCircle, 
  AlertCircle, 
  Lightbulb, 
  RefreshCw, 
  Target, 
  FileText,
  Search,
  TrendingUp,
  Zap,
  Shield,
  Eye,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from "lucide-react"

export function ATSAnalyzer({ resumeData, onClose }) {
  const [analysis, setAnalysis] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [targetJob, setTargetJob] = useState("")

  const analyzeATS = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/ats-analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          resumeData,
          targetJob: targetJob.trim() || null
        }),
      })

      if (!response.ok) {
        throw new Error("ATS analysis failed")
      }

      const data = await response.json()
      setAnalysis(data.analysis)
    } catch (err) {
      setError("Failed to analyze ATS compatibility. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-600"
    if (score >= 80) return "text-green-500"
    if (score >= 70) return "text-yellow-500"
    if (score >= 60) return "text-orange-500"
    return "text-red-500"
  }

  const getScoreBadgeVariant = (score) => {
    if (score >= 90) return "default"
    if (score >= 80) return "secondary"
    if (score >= 70) return "outline"
    return "destructive"
  }

  const getCompatibilityIcon = (compatibility) => {
    switch (compatibility) {
      case 'Excellent':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case 'Very Good':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'Good':
        return <Target className="h-5 w-5 text-yellow-500" />
      case 'Fair':
        return <AlertCircle className="h-5 w-5 text-orange-500" />
      case 'Poor':
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      default:
        return <XCircle className="h-5 w-5 text-red-600" />
    }
  }

  if (isLoading) {
    return (
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin mb-4">
              <Shield className="h-8 w-8 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Analyzing ATS Compatibility</h3>
            <p className="text-muted-foreground text-center">
              Checking keywords, formatting, readability, and structure...
            </p>
            <div className="w-full max-w-xs mt-4">
              <Progress value={66} className="animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Analysis Failed</h3>
            <p className="text-muted-foreground text-center mb-4">{error}</p>
            <Button onClick={analyzeATS} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analysis) {
    return (
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            ATS Compatibility Analyzer
          </CardTitle>
          <CardDescription>
            Get detailed feedback on how well your resume will pass through Applicant Tracking Systems
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Target Job Title (Optional)
              </label>
              <input
                type="text"
                value={targetJob}
                onChange={(e) => setTargetJob(e.target.value)}
                placeholder="e.g., Software Engineer, Marketing Manager"
                className="w-full p-3 border border-border rounded-lg"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Adding a target job will provide more specific keyword recommendations
              </p>
            </div>
            
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-accent mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground mb-6">
                Get comprehensive ATS compatibility feedback including keyword optimization, 
                formatting analysis, and readability assessment
              </p>
              <Button onClick={analyzeATS} size="lg">
                <Shield className="h-4 w-4 mr-2" />
                Analyze ATS Compatibility
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overall ATS Score */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-accent" />
              ATS Compatibility Score
            </div>
            <div className="flex items-center gap-2">
              {getCompatibilityIcon(analysis.compatibility)}
              <Badge variant={getScoreBadgeVariant(analysis.totalScore)} className="text-lg px-3 py-1">
                {analysis.totalScore}/100
              </Badge>
            </div>
          </CardTitle>
          <CardDescription>{analysis.summary}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-foreground">Overall ATS Score</span>
                <span className={`text-sm font-bold ${getScoreColor(analysis.totalScore)}`}>
                  {analysis.totalScore}% - {analysis.compatibility}
                </span>
              </div>
              <Progress value={analysis.totalScore} className="h-3" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4">
              {Object.entries(analysis.categoryBreakdown).map(([key, category]) => (
                <div key={key} className="text-center">
                  <div className={`text-2xl font-bold ${getScoreColor(category.score)}`}>
                    {category.score}
                  </div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {key}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="formatting">Formatting</TabsTrigger>
          <TabsTrigger value="readability">Readability</TabsTrigger>
          <TabsTrigger value="improvements">Improvements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Category Breakdown */}
          <div className="grid md:grid-cols-2 gap-6">
            {Object.entries(analysis.categoryBreakdown).map(([key, category]) => (
              <Card key={key} className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-lg">
                    <span className="capitalize flex items-center gap-2">
                      {key === 'keywords' && <Search className="h-4 w-4" />}
                      {key === 'formatting' && <FileText className="h-4 w-4" />}
                      {key === 'readability' && <Eye className="h-4 w-4" />}
                      {key === 'structure' && <BarChart3 className="h-4 w-4" />}
                      {key === 'content' && <TrendingUp className="h-4 w-4" />}
                      {key}
                    </span>
                    <Badge variant={getScoreBadgeVariant(category.score)}>
                      {category.score}/100
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {category.feedback.map((feedback, index) => (
                    <div key={index} className="flex items-start gap-2">
                      {category.score >= 80 ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      )}
                      <p className="text-sm text-foreground">{feedback}</p>
                    </div>
                  ))}

                  {category.improvements && category.improvements.length > 0 && (
                    <div className="pt-2 border-t border-border">
                      <h4 className="text-sm font-medium text-foreground mb-2">Improvements:</h4>
                      <ul className="space-y-1">
                        {category.improvements.slice(0, 3).map((improvement, index) => (
                          <li key={index} className="text-xs text-muted-foreground flex items-start gap-2">
                            <Lightbulb className="h-3 w-3 text-accent mt-0.5 flex-shrink-0" />
                            {improvement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="keywords" className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-accent" />
                Keyword Analysis
              </CardTitle>
              <CardDescription>
                How well your resume matches ATS keyword requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Matched Keywords */}
              {analysis.categoryBreakdown.keywords.matchedKeywords && analysis.categoryBreakdown.keywords.matchedKeywords.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">Keywords Found ({analysis.categoryBreakdown.keywords.matchedKeywords.length})</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.categoryBreakdown.keywords.matchedKeywords.slice(0, 20).map((keyword, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Keywords */}
              {analysis.categoryBreakdown.keywords.missingKeywords && analysis.categoryBreakdown.keywords.missingKeywords.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">Missing Important Keywords</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.categoryBreakdown.keywords.missingKeywords.map((keyword, index) => (
                      <Badge key={index} variant="destructive" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Job-Specific Insights */}
              {analysis.targetJobInsights && (
                <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg">
                  <h4 className="text-sm font-medium text-foreground mb-2">
                    Job-Specific Analysis: {analysis.targetJobInsights.jobTitle}
                  </h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    Industry Alignment: {analysis.targetJobInsights.industryAlignment}
                  </p>
                  {analysis.targetJobInsights.missingKeywords.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-foreground mb-2">Missing Job-Specific Keywords:</p>
                      <div className="flex flex-wrap gap-1">
                        {analysis.targetJobInsights.missingKeywords.map((keyword, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="formatting" className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" />
                Formatting Analysis
              </CardTitle>
              <CardDescription>
                ATS-friendly formatting and structure requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">Formatting Checklist</h4>
                  <div className="space-y-2">
                    {[
                      { item: 'Contact Information Complete', score: analysis.categoryBreakdown.formatting.score >= 25 },
                      { item: 'Work Experience Section', score: analysis.categoryBreakdown.formatting.score >= 50 },
                      { item: 'Education Section', score: analysis.categoryBreakdown.formatting.score >= 75 },
                      { item: 'Skills Section', score: analysis.categoryBreakdown.formatting.score >= 100 },
                      { item: 'Clean Formatting', score: analysis.categoryBreakdown.formatting.score >= 60 },
                      { item: 'Consistent Dates', score: analysis.categoryBreakdown.formatting.score >= 70 },
                      { item: 'Bullet Points Used', score: analysis.categoryBreakdown.formatting.score >= 80 }
                    ].map((check, index) => (
                      <div key={index} className="flex items-center gap-2">
                        {check.score ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-sm text-foreground">{check.item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">ATS Formatting Tips</h4>
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    <li>• Use standard fonts (Arial, Calibri, Times New Roman)</li>
                    <li>• Avoid tables, images, and graphics</li>
                    <li>• Use consistent date formatting</li>
                    <li>• Include bullet points for readability</li>
                    <li>• Keep formatting simple and clean</li>
                    <li>• Use standard section headers</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="readability" className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-accent" />
                Readability Analysis
              </CardTitle>
              <CardDescription>
                How clear and readable your resume content is
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">Readability Factors</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground">Sentence Length</span>
                      <Badge variant={analysis.categoryBreakdown.readability.score >= 70 ? "default" : "secondary"}>
                        {analysis.categoryBreakdown.readability.score >= 70 ? "Good" : "Needs Work"}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground">Active Voice</span>
                      <Badge variant={analysis.categoryBreakdown.readability.score >= 60 ? "default" : "secondary"}>
                        {analysis.categoryBreakdown.readability.score >= 60 ? "Good" : "Needs Work"}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground">Quantified Results</span>
                      <Badge variant={analysis.categoryBreakdown.readability.score >= 50 ? "default" : "secondary"}>
                        {analysis.categoryBreakdown.readability.score >= 50 ? "Good" : "Needs Work"}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground">Buzzword Usage</span>
                      <Badge variant={analysis.categoryBreakdown.readability.score >= 80 ? "default" : "secondary"}>
                        {analysis.categoryBreakdown.readability.score >= 80 ? "Good" : "Needs Work"}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">Readability Tips</h4>
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    <li>• Keep sentences under 20 words</li>
                    <li>• Use active voice instead of passive</li>
                    <li>• Include specific numbers and percentages</li>
                    <li>• Avoid overused buzzwords</li>
                    <li>• Use bullet points for easy scanning</li>
                    <li>• Write in past tense for previous roles</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="improvements" className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-accent" />
                Actionable Improvements
              </CardTitle>
              <CardDescription>
                Prioritized suggestions to improve your ATS compatibility
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.improvements.map((improvement, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-accent/5 rounded-lg border border-accent/20">
                    <div className="flex-shrink-0 w-6 h-6 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{improvement}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button onClick={analyzeATS} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Re-analyze
        </Button>
        {onClose && (
          <Button onClick={onClose} variant="ghost">
            Close Analysis
          </Button>
        )}
      </div>
    </div>
  )
}
