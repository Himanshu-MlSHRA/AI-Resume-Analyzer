"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  ArrowRight, 
  CheckCircle, 
  AlertCircle, 
  Lightbulb, 
  RefreshCw, 
  Target, 
  FileText,
  Search,
  TrendingUp,
  Zap,
  Users,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  BookOpen,
  Network,
  Calendar,
  Star
} from "lucide-react"

export function CareerPivotAnalyzer({ resumeData, onClose }) {
  const [analysis, setAnalysis] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [currentRole, setCurrentRole] = useState("")
  const [targetRole, setTargetRole] = useState("")
  const [availableTransitions, setAvailableTransitions] = useState([])

  // Load available transitions on component mount
  useEffect(() => {
    loadAvailableTransitions()
  }, [])

  const loadAvailableTransitions = async () => {
    try {
      const response = await fetch("/api/career-pivot")
      if (response.ok) {
        const data = await response.json()
        setAvailableTransitions(data.transitions || [])
      }
    } catch (err) {
      console.error("Failed to load transitions:", err)
    }
  }

  const analyzePivot = async () => {
    if (!currentRole.trim() || !targetRole.trim()) {
      setError("Please enter both your current role and target role")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/career-pivot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          currentRole: currentRole.trim(),
          targetRole: targetRole.trim(),
          resumeData
        }),
      })

      if (!response.ok) {
        throw new Error("Career pivot analysis failed")
      }

      const data = await response.json()
      setAnalysis(data.analysis)
    } catch (err) {
      setError("Failed to analyze career pivot. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const selectTransition = (transition) => {
    setCurrentRole(transition.from)
    setTargetRole(transition.to)
  }

  const getConfidenceColor = (level) => {
    switch (level) {
      case 'High': return "text-green-600"
      case 'Medium': return "text-yellow-600"
      case 'Low': return "text-orange-600"
      default: return "text-red-600"
    }
  }

  const getConfidenceBadgeVariant = (level) => {
    switch (level) {
      case 'High': return "default"
      case 'Medium': return "secondary"
      case 'Low': return "outline"
      default: return "destructive"
    }
  }

  const getSkillGapColor = (priority) => {
    switch (priority) {
      case 3: return "text-red-600"
      case 2: return "text-orange-600"
      case 1: return "text-yellow-600"
      default: return "text-gray-600"
    }
  }

  if (isLoading) {
    return (
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin mb-4">
              <ArrowRight className="h-8 w-8 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Analyzing Career Pivot</h3>
            <p className="text-muted-foreground text-center">
              Analyzing your skills and mapping your path to {targetRole}...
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
            <Button onClick={analyzePivot} variant="outline">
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
            <ArrowRight className="h-5 w-5 text-accent" />
            Career Path Pivot Analyzer
          </CardTitle>
          <CardDescription>
            Discover how to transition from your current role to your dream career
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Transition Options */}
          {availableTransitions.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Popular Career Transitions</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {availableTransitions.map((transition) => (
                  <Card 
                    key={transition.key} 
                    className="border-border hover:border-accent cursor-pointer transition-colors"
                    onClick={() => selectTransition(transition)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-foreground">
                            {transition.from} → {transition.to}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {transition.description}
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-accent" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Custom Transition Input */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Or specify your own transition</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="currentRole">Current Role</Label>
                <Input
                  id="currentRole"
                  value={currentRole}
                  onChange={(e) => setCurrentRole(e.target.value)}
                  placeholder="e.g., Teacher, Marketing Manager"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="targetRole">Target Role</Label>
                <Input
                  id="targetRole"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g., UX Designer, Data Scientist"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <div className="text-center py-8">
            <ArrowRight className="h-12 w-12 text-accent mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Pivot?</h3>
            <p className="text-muted-foreground mb-6">
              Get personalized insights on how to transition from {currentRole || "your current role"} to {targetRole || "your target role"}
            </p>
            <Button 
              onClick={analyzePivot} 
              size="lg"
              disabled={!currentRole.trim() || !targetRole.trim()}
            >
              <ArrowRight className="h-4 w-4 mr-2" />
              Analyze Career Pivot
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Transition Overview */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowRight className="h-5 w-5 text-accent" />
              Career Transition: {analysis.currentRole} → {analysis.targetRole}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={getConfidenceBadgeVariant(analysis.confidenceScore.level)} className="text-lg px-3 py-1">
                {analysis.confidenceScore.score}/100
              </Badge>
            </div>
          </CardTitle>
          <CardDescription>
            Confidence Level: <span className={getConfidenceColor(analysis.confidenceScore.level)}>
              {analysis.confidenceScore.level}
            </span> - {analysis.confidenceScore.factors.transferableSkills} transferable skills identified
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-foreground">Transition Confidence</span>
                <span className={`text-sm font-bold ${getConfidenceColor(analysis.confidenceScore.level)}`}>
                  {analysis.confidenceScore.score}% - {analysis.confidenceScore.level}
                </span>
              </div>
              <Progress value={analysis.confidenceScore.score} className="h-3" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{analysis.confidenceScore.factors.transferableSkills}</div>
                <div className="text-xs text-muted-foreground">Transferable Skills</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{analysis.skillGapAnalysis.totalGaps}</div>
                <div className="text-xs text-muted-foreground">Skills to Learn</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{analysis.keywordTranslations.length}</div>
                <div className="text-xs text-muted-foreground">Keyword Translations</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{analysis.portfolioSuggestions.length}</div>
                <div className="text-xs text-muted-foreground">Portfolio Ideas</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="action">Action Plan</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Transferable Skills */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Your Transferable Skills
              </CardTitle>
              <CardDescription>
                Skills from your current role that apply to {analysis.targetRole}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.transferableSkills.map((skill, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-foreground">{skill.skill}</span>
                        <Badge variant="outline" className="text-xs">
                          {skill.confidence}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{skill.description}</p>
                      <p className="text-xs text-muted-foreground">
                        <strong>Evidence:</strong> {skill.currentEvidence}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          {/* Skill Gaps */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-accent" />
                Skills You Need to Learn
              </CardTitle>
              <CardDescription>
                Priority skills to develop for your transition to {analysis.targetRole}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.skillGapAnalysis.missing.map((skill, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="h-4 w-4 text-orange-600" />
                      <span className="font-medium text-foreground">{skill.skill}</span>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getSkillGapColor(skill.priority)}`}
                    >
                      Priority {skill.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Partial Matches */}
          {analysis.skillGapAnalysis.partial.length > 0 && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-600" />
                  Skills to Strengthen
                </CardTitle>
                <CardDescription>
                  You have some experience with these skills - build on them!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.skillGapAnalysis.partial.map((skill, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <div className="flex items-center gap-3">
                        <Lightbulb className="h-4 w-4 text-yellow-600" />
                        <span className="font-medium text-foreground">{skill.skill}</span>
                        <span className="text-sm text-muted-foreground">(similar to {skill.match})</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {skill.confidence}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="keywords" className="space-y-6">
          {/* Keyword Translations */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-accent" />
                Keyword Translation Guide
              </CardTitle>
              <CardDescription>
                How to reframe your current experience for {analysis.targetRole}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.keywordTranslations.map((translation, index) => (
                  <div key={index} className="p-4 bg-accent/5 rounded-lg border border-accent/20">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-foreground">"{translation.current}"</span>
                      <ArrowRight className="h-4 w-4 text-accent" />
                      <span className="font-medium text-accent">"{translation.target}"</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Context:</strong> {translation.context}
                    </p>
                    <p className="text-sm text-foreground">{translation.suggestion}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="action" className="space-y-6">
          {/* Action Plan */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-600" />
                  Immediate (30 days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.actionPlan.immediate.map((action, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      {action}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-yellow-600" />
                  Short-term (1-3 months)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.actionPlan.shortTerm.map((action, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Lightbulb className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      {action}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  Long-term (3-6 months)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.actionPlan.longTerm.map((action, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Star className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      {action}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Resume Updates */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" />
                Resume Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.actionPlan.resumeUpdates.map((update, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <FileText className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    {update}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Skill Development */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-accent" />
                Skill Development
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.actionPlan.skillDevelopment.map((skill, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <BookOpen className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    {skill}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Networking */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-5 w-5 text-accent" />
                Networking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.actionPlan.networking.map((tip, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <Network className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-6">
          {/* Portfolio Suggestions */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-accent" />
                Portfolio Project Ideas
              </CardTitle>
              <CardDescription>
                Build these projects to demonstrate your transition to {analysis.targetRole}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.portfolioSuggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-accent/5 rounded-lg border border-accent/20">
                    <div className="flex-shrink-0 w-6 h-6 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <p className="text-sm text-foreground">{suggestion}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button onClick={analyzePivot} variant="outline">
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
