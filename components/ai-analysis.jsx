"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Lightbulb, 
  RefreshCw, 
  TrendingUp, 
  Target, 
  Briefcase,
  DollarSign,
  Users,
  BarChart3,
  Search,
  Globe,
  Zap
} from "lucide-react"

export function AIAnalysis({ resumeData, onClose }) {
  const [analysis, setAnalysis] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [researchData, setResearchData] = useState(null)
  const [isResearching, setIsResearching] = useState(false)
  const [researchError, setResearchError] = useState(null)
  const [selectedWeakPoint, setSelectedWeakPoint] = useState("")
  const [researchType, setResearchType] = useState("enhance")
  const [jobMatchData, setJobMatchData] = useState(null)
  const [isJobMatching, setIsJobMatching] = useState(false)
  const [jobMatchError, setJobMatchError] = useState(null)
  const [searchJobTitle, setSearchJobTitle] = useState("")
  const [jobAnalysisData, setJobAnalysisData] = useState(null)
  const [isAnalyzingJob, setIsAnalyzingJob] = useState(false)
  const [jobAnalysisError, setJobAnalysisError] = useState(null)

  // Helper function to transform form data to API format
  const transformResumeData = (data) => {
    return {
      ...data,
      personal: {
        ...data.personal,
        name: data.personal?.firstName && data.personal?.lastName 
          ? `${data.personal.firstName} ${data.personal.lastName}`.trim()
          : data.personal?.name || ""
      },
      experience: data.experience?.map(exp => ({
        company: exp.company,
        position: exp.jobTitle,
        startDate: exp.startDate,
        endDate: exp.current ? 'Present' : exp.endDate,
        description: exp.description
      })) || [],
      education: data.education?.map(edu => ({
        institution: edu.school,
        degree: edu.degree,
        graduationYear: edu.graduationDate
      })) || []
    }
  }

  const analyzeResume = async () => {
    setIsLoading(true)
    setError(null)

    // Debug logging
    console.log("Original resume data:", resumeData)
    
    // Validate resume data
    if (!resumeData || Object.keys(resumeData).length === 0) {
      setError("No resume data available. Please fill in your resume details first.")
      setIsLoading(false)
      return
    }

    // Transform form data to match expected API format
    const transformedData = transformResumeData(resumeData)
    console.log("Transformed resume data:", transformedData)

    try {
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ resumeData: transformedData }),
      })

      console.log("API Response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("API Error response:", errorText)
        throw new Error(`Analysis failed: ${response.status}`)
      }

      const data = await response.json()
      console.log("API Response data:", data)
      setAnalysis(data.analysis)
    } catch (err) {
      console.error("Analysis error:", err)
      setError(`Failed to analyze resume: ${err.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  const researchEnhancement = async () => {
    if (!selectedWeakPoint.trim()) {
      setResearchError("Please enter a weak point to research")
      return
    }

    setIsResearching(true)
    setResearchError(null)

    try {
      const response = await fetch("/api/enhance-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          weakPoint: selectedWeakPoint,
          jobTitle: resumeData.personal?.jobTitle || "Software Engineer",
          industry: resumeData.personal?.industry || "Technology",
          researchType: researchType
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Research failed")
      }

      const data = await response.json()
      setResearchData(data.data)
    } catch (err) {
      setResearchError(err.message)
    } finally {
      setIsResearching(false)
    }
  }

  const researchIndustryTrends = async () => {
    setIsResearching(true)
    setResearchError(null)

    try {
      const response = await fetch("/api/enhance-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          weakPoint: "",
          jobTitle: resumeData.personal?.jobTitle || "Software Engineer",
          industry: resumeData.personal?.industry || "Technology",
          researchType: "trends"
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Research failed")
      }

      const data = await response.json()
      setResearchData(data.data)
    } catch (err) {
      setResearchError(err.message)
    } finally {
      setIsResearching(false)
    }
  }

  const analyzeJobMatches = async () => {
    setIsJobMatching(true)
    setJobMatchError(null)

    // Transform data for job matching
    const transformedData = transformResumeData(resumeData)

    try {
      const response = await fetch("/api/job-matches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          skills: transformedData.skills || [],
          jobTitle: searchJobTitle || transformedData.personal?.jobTitle,
          industry: transformedData.personal?.industry,
          experienceLevel: getExperienceLevel(transformedData.experience),
          location: transformedData.personal?.location
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Job matching failed")
      }

      const data = await response.json()
      setJobMatchData(data.data)
    } catch (err) {
      setJobMatchError(err.message)
    } finally {
      setIsJobMatching(false)
    }
  }

  const analyzeJobTitle = async () => {
    if (!searchJobTitle.trim()) {
      setJobAnalysisError("Please enter a job title to analyze")
      return
    }

    setIsAnalyzingJob(true)
    setJobAnalysisError(null)

    // Transform data for job title analysis
    const transformedData = transformResumeData(resumeData)

    try {
      const response = await fetch("/api/analyze-job-title", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          jobTitle: searchJobTitle,
          industry: transformedData.personal?.industry || "Technology",
          experienceLevel: getExperienceLevel(transformedData.experience),
          location: transformedData.personal?.location || "Global"
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Job title analysis failed")
      }

      const data = await response.json()
      setJobAnalysisData(data.data)
    } catch (err) {
      setJobAnalysisError(err.message)
    } finally {
      setIsAnalyzingJob(false)
    }
  }


  const getExperienceLevel = (experience) => {
    if (!experience || experience.length === 0) return 'entry'
    
    const totalYears = experience.reduce((years, exp) => {
      if (exp.startDate && exp.endDate) {
        const start = new Date(exp.startDate)
        const end = exp.endDate === 'Present' ? new Date() : new Date(exp.endDate)
        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
        return years + (months / 12)
      }
      return years
    }, 0)
    
    if (totalYears < 2) return 'entry'
    if (totalYears < 5) return 'mid'
    return 'senior'
  }

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-600"
    if (score >= 75) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadgeVariant = (score) => {
    if (score >= 90) return "default"
    if (score >= 75) return "secondary"
    return "destructive"
  }

  if (isLoading) {
    return (
      <Card className="border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin mb-4">
              <Sparkles className="h-8 w-8 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Analyzing Your Resume</h3>
            <p className="text-muted-foreground text-center">
              Our AI is reviewing your resume for grammar, content, formatting, and impact...
            </p>
            <div className="w-full max-w-xs mt-4">
              <Progress value={33} className="animate-pulse" />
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
            <div className="text-center space-y-2 mb-4">
              <p className="text-sm text-muted-foreground">
                Make sure you have filled in your resume details before running the analysis.
              </p>
              <p className="text-xs text-muted-foreground">
                Check the browser console for more details about the error.
              </p>
            </div>
            <Button onClick={analyzeResume} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analysis) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              AI Resume Analysis
            </div>
            <Badge variant={getScoreBadgeVariant(analysis.overallScore)} className="text-lg px-3 py-1">
              {analysis.overallScore}/100
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-foreground">Overall Resume Score</span>
                <span className={`text-sm font-bold ${getScoreColor(analysis.overallScore)}`}>
                  {analysis.overallScore}%
                </span>
              </div>
              <Progress value={analysis.overallScore} className="h-3" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              {Object.entries(analysis.sections).map(([key, section]) => (
                <div key={key} className="text-center">
                  <div className={`text-2xl font-bold ${getScoreColor(section.score)}`}>{section.score}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {key === "keywords" ? "Keywords" : key}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Analysis Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="job-matches">Job Matches</TabsTrigger>
          <TabsTrigger value="career">Career Insights</TabsTrigger>
          <TabsTrigger value="market">Market Data</TabsTrigger>
          <TabsTrigger value="research">Research & Enhance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Detailed Analysis */}
          <div className="grid md:grid-cols-2 gap-6">
            {Object.entries(analysis.sections).map(([key, section]) => (
              <Card key={key} className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-lg">
                    <span className="capitalize">{key === "keywords" ? "Keywords" : key}</span>
                    <Badge variant={getScoreBadgeVariant(section.score)}>{section.score}/100</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {section.feedback.map((feedback, index) => (
                    <div key={index} className="flex items-start gap-2">
                      {section.score >= 85 ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      )}
                      <p className="text-sm text-foreground">{feedback}</p>
                    </div>
                  ))}

                  {section.suggestions.length > 0 && (
                    <div className="pt-2 border-t border-border">
                      <h4 className="text-sm font-medium text-foreground mb-2">Suggestions:</h4>
                      <ul className="space-y-1">
                        {section.suggestions.map((suggestion, index) => (
                          <li key={index} className="text-xs text-muted-foreground flex items-start gap-2">
                            <Lightbulb className="h-3 w-3 text-accent mt-0.5 flex-shrink-0" />
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Improvement Suggestions */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-accent" />
                Key Improvements
              </CardTitle>
              <CardDescription>Prioritized suggestions to enhance your resume's effectiveness</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {analysis.improvements.map((improvement, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-accent/5 rounded-lg border border-accent/20">
                    <div className="flex-shrink-0 w-6 h-6 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <p className="text-sm text-foreground">{improvement}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="job-matches" className="space-y-6">
          {/* Job Search Section */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-accent" />
                Find Your Perfect Job Match
              </CardTitle>
              <CardDescription>
                Discover which roles align with your current skills and see what you need to learn
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Search for specific job titles
                </label>
                <input
                  type="text"
                  value={searchJobTitle}
                  onChange={(e) => setSearchJobTitle(e.target.value)}
                  placeholder="e.g., Software Engineer, Data Scientist, Product Manager"
                  className="w-full p-3 border border-border rounded-lg"
                />
              </div>

              {jobMatchError && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">{jobMatchError}</p>
                </div>
              )}

              {jobAnalysisError && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">{jobAnalysisError}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  onClick={analyzeJobTitle} 
                  disabled={isAnalyzingJob || !searchJobTitle.trim()}
                  className="w-full"
                  size="lg"
                >
                  {isAnalyzingJob ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Job Title...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      AI Job Analysis
                    </>
                  )}
                </Button>

                <Button 
                  onClick={analyzeJobMatches} 
                  disabled={isJobMatching}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  {isJobMatching ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Job Matches...
                    </>
                  ) : (
                    <>
                      <Target className="h-4 w-4 mr-2" />
                      Analyze Job Matches
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* AI Job Analysis Results */}
          {jobAnalysisData && (
            <div className="space-y-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-accent" />
                    AI Analysis: {jobAnalysisData.jobTitle}
                  </CardTitle>
                  <CardDescription>
                    Comprehensive skill analysis with popularity rankings and market insights
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Core Skills */}
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-4">Core Skills Required</h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Technical Skills</h5>
                        <div className="flex flex-wrap gap-2">
                          {jobAnalysisData.coreSkills.technical.map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Soft Skills</h5>
                        <div className="flex flex-wrap gap-2">
                          {jobAnalysisData.coreSkills.soft.map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Industry-Specific</h5>
                        <div className="flex flex-wrap gap-2">
                          {jobAnalysisData.coreSkills.industrySpecific.map((skill, index) => (
                            <Badge key={index} variant="default" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Emerging Skills</h5>
                        <div className="flex flex-wrap gap-2">
                          {jobAnalysisData.coreSkills.emerging.map((skill, index) => (
                            <Badge key={index} variant="destructive" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Popularity Rankings */}
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-4">Skill Popularity Rankings</h4>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          Most Popular
                        </h5>
                        <div className="space-y-2">
                          {jobAnalysisData.popularityRankings.popular.map((skill, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="text-xs font-bold text-green-600">#{index + 1}</span>
                              <span className="text-sm text-foreground">{skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                          <Zap className="h-4 w-4 text-orange-600" />
                          Trending Now
                        </h5>
                        <div className="space-y-2">
                          {jobAnalysisData.popularityRankings.trending.map((skill, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="text-xs font-bold text-orange-600">#{index + 1}</span>
                              <span className="text-sm text-foreground">{skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                          Most Reliable
                        </h5>
                        <div className="space-y-2">
                          {jobAnalysisData.popularityRankings.reliable.map((skill, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="text-xs font-bold text-blue-600">#{index + 1}</span>
                              <span className="text-sm text-foreground">{skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Market Analysis */}
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-4">Market Analysis</h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-foreground">Demand Level:</span>
                          <Badge variant={jobAnalysisData.marketAnalysis.demand === 'Very High' ? 'default' : 'secondary'}>
                            {jobAnalysisData.marketAnalysis.demand}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-foreground">Salary Range:</span>
                          <span className="text-sm font-medium text-foreground">{jobAnalysisData.marketAnalysis.salaryRange}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-foreground">Growth:</span>
                          <Badge variant={jobAnalysisData.marketAnalysis.growth === 'Rapidly Growing' ? 'default' : 'secondary'}>
                            {jobAnalysisData.marketAnalysis.growth}
                          </Badge>
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Key Industries</h5>
                        <div className="flex flex-wrap gap-2">
                          {jobAnalysisData.marketAnalysis.keyIndustries.map((industry, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {industry}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Development Recommendations */}
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-4">Development Recommendations</h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Priority Skills to Learn</h5>
                        <div className="space-y-2">
                          {jobAnalysisData.developmentRecommendations.prioritySkills.map((skill, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="text-xs font-bold text-accent">#{index + 1}</span>
                              <span className="text-sm text-foreground">{skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Learning Resources</h5>
                        <div className="space-y-2">
                          {jobAnalysisData.developmentRecommendations.resources.map((resource, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <Lightbulb className="h-3 w-3 text-accent" />
                              <span className="text-sm text-foreground">{resource}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3">
                          <span className="text-xs text-muted-foreground">
                            Estimated Timeline: {jobAnalysisData.developmentRecommendations.timeline}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Career Progression */}
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-4">Career Progression Path</h4>
                    <div className="grid md:grid-cols-4 gap-4">
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Entry Level</h5>
                        <div className="space-y-1">
                          {jobAnalysisData.careerProgression.entryLevel.map((role, index) => (
                            <div key={index} className="text-xs text-muted-foreground">{role}</div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Mid Level</h5>
                        <div className="space-y-1">
                          {jobAnalysisData.careerProgression.midLevel.map((role, index) => (
                            <div key={index} className="text-xs text-muted-foreground">{role}</div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Senior Level</h5>
                        <div className="space-y-1">
                          {jobAnalysisData.careerProgression.seniorLevel.map((role, index) => (
                            <div key={index} className="text-xs text-muted-foreground">{role}</div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h5 className="text-sm font-medium text-foreground mb-2">Alternative Paths</h5>
                        <div className="space-y-1">
                          {jobAnalysisData.careerProgression.alternativePaths.map((role, index) => (
                            <div key={index} className="text-xs text-muted-foreground">{role}</div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Enhanced Job Matches Results */}
          {jobMatchData ? (
            <div className="space-y-6">
              {/* Summary Stats */}
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-accent" />
                    Match Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent">{jobMatchData.summary.totalMatches}</div>
                      <div className="text-xs text-muted-foreground">Job Matches</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{Math.round(jobMatchData.summary.averageMatchScore)}%</div>
                      <div className="text-xs text-muted-foreground">Avg Match Score</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{jobMatchData.summary.skillGaps}</div>
                      <div className="text-xs text-muted-foreground">Skill Gaps</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        ${jobMatchData.salaryInsights.averageSalary.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">Avg Salary</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : analysis.jobMatches && analysis.jobMatches.length > 0 ? (
            <div className="grid gap-4">
              {analysis.jobMatches.map((match, index) => (
                <Card key={index} className="border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-accent" />
                        {match.jobTitle}
                      </div>
                      <Badge variant={match.matchScore >= 70 ? "default" : "secondary"}>
                        {Math.round(match.matchScore)}% Match
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Matched Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {match.matchedSkills.map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {match.missingSkills.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-foreground mb-2">Missing Skills:</h4>
                          <div className="flex flex-wrap gap-2">
                            {match.missingSkills.slice(0, 5).map((skill, skillIndex) => (
                              <Badge key={skillIndex} variant="destructive" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-border">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No Job Matches Found</h3>
                  <p className="text-muted-foreground">
                    Add more skills to your resume to see job matches
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Skill Gaps */}
          {analysis.skillGaps && analysis.skillGaps.length > 0 && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-accent" />
                  Skill Gaps Analysis
                </CardTitle>
                <CardDescription>Skills you should consider developing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.skillGaps.map((gap, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{gap.skill}</p>
                        <p className="text-xs text-muted-foreground">{gap.suggestion}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="career" className="space-y-6">
          {/* Career Insights */}
          {analysis.careerInsights && analysis.careerInsights.length > 0 ? (
            <div className="grid gap-4">
              {analysis.careerInsights.map((insight, index) => (
                <Card key={index} className="border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-accent" />
                      {insight.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-sm text-foreground">{insight.content}</p>
                      {insight.suggestions && insight.suggestions.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-foreground mb-2">Recommendations:</h4>
                          <ul className="space-y-1">
                            {insight.suggestions.map((suggestion, suggestionIndex) => (
                              <li key={suggestionIndex} className="text-xs text-muted-foreground flex items-start gap-2">
                                <Lightbulb className="h-3 w-3 text-accent mt-0.5 flex-shrink-0" />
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
          ) : (
            <Card className="border-border">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Career Insights</h3>
                  <p className="text-muted-foreground">
                    Add more experience and skills to get personalized career insights
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="market" className="space-y-6">
          {/* Market Insights */}
          {analysis.marketInsights && analysis.marketInsights.length > 0 ? (
            <div className="grid gap-4">
              {analysis.marketInsights.map((insight, index) => (
                <Card key={index} className="border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-accent" />
                      {insight.jobTitle} Market Data
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">{insight.matchScore}%</div>
                        <div className="text-xs text-muted-foreground">Match Score</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-foreground">{insight.salaryRange}</div>
                        <div className="text-xs text-muted-foreground">Salary Range</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-foreground">{insight.industries}</div>
                        <div className="text-xs text-muted-foreground">Industries</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-foreground">
                          {insight.inDemandSkills.join(', ')}
                        </div>
                        <div className="text-xs text-muted-foreground">In-Demand Skills</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-border">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Market Data</h3>
                  <p className="text-muted-foreground">
                    Add skills to see market insights and salary data
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>


        <TabsContent value="research" className="space-y-6">
          {/* Research & Enhancement Tools */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Point Enhancement */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-accent" />
                  Enhance Weak Points
                </CardTitle>
                <CardDescription>
                  Research and improve specific resume points with real-time data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Weak Resume Point
                  </label>
                  <textarea
                    value={selectedWeakPoint}
                    onChange={(e) => setSelectedWeakPoint(e.target.value)}
                    placeholder="e.g., 'Responsible for managing social media'"
                    className="w-full p-3 border border-border rounded-lg resize-none"
                    rows={3}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Research Type
                  </label>
                  <select
                    value={researchType}
                    onChange={(e) => setResearchType(e.target.value)}
                    className="w-full p-2 border border-border rounded-lg"
                  >
                    <option value="enhance">Enhance Point</option>
                    <option value="trends">Industry Trends</option>
                  </select>
                </div>

                {researchError && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive">{researchError}</p>
                  </div>
                )}

                <Button 
                  onClick={researchEnhancement} 
                  disabled={isResearching || !selectedWeakPoint.trim()}
                  className="w-full"
                >
                  {isResearching ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Researching...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Research & Enhance
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Industry Trends */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-accent" />
                  Industry Trends
                </CardTitle>
                <CardDescription>
                  Get current market insights and trending skills
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  Research the latest trends, skills, and best practices for your role and industry.
                </div>

                <Button 
                  onClick={researchIndustryTrends} 
                  disabled={isResearching}
                  variant="outline"
                  className="w-full"
                >
                  {isResearching ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Researching...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Research Trends
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Research Results */}
          {researchData && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-accent" />
                  Research Results
                </CardTitle>
                <CardDescription>
                  Real-time insights and enhancement suggestions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {researchType === "enhance" ? (
                  <div className="space-y-4">
                    {researchData.analysis && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Analysis</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                          {researchData.analysis}
                        </p>
                      </div>
                    )}

                    {researchData.enhancedVersions && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Enhanced Versions</h4>
                        <div className="space-y-2">
                          {researchData.enhancedVersions.split('\n').filter(line => line.trim()).map((version, index) => (
                            <div key={index} className="p-3 bg-accent/5 border border-accent/20 rounded-lg">
                              <p className="text-sm text-foreground">{version.trim()}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {researchData.keyMetrics && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Key Metrics to Include</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                          {researchData.keyMetrics}
                        </p>
                      </div>
                    )}

                    {researchData.industryKeywords && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Industry Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                          {researchData.industryKeywords.split(',').map((keyword, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {keyword.trim()}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {researchData.inDemandSkills && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">In-Demand Skills</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                          {researchData.inDemandSkills}
                        </p>
                      </div>
                    )}

                    {researchData.keyMetrics && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Key Metrics & KPIs</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                          {researchData.keyMetrics}
                        </p>
                      </div>
                    )}

                    {researchData.terminology && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Industry Terminology</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                          {researchData.terminology}
                        </p>
                      </div>
                    )}

                    {researchData.developments && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Recent Developments</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                          {researchData.developments}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button onClick={analyzeResume} variant="outline">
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
