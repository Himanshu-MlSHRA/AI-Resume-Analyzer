'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Search, 
  Building2, 
  TrendingUp, 
  Target, 
  Lightbulb, 
  CheckCircle, 
  AlertCircle,
  ExternalLink,
  Users,
  BarChart3,
  Star
} from 'lucide-react'

export function CompetitiveAnalysis({ resumeData }) {
  const [targetJobTitle, setTargetJobTitle] = useState('')
  const [targetCompany, setTargetCompany] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisData, setAnalysisData] = useState(null)
  const [error, setError] = useState(null)

  const analyzeCompetition = async () => {
    if (!targetJobTitle.trim() || !targetCompany.trim()) {
      setError('Please enter both job title and company')
      return
    }

    setIsAnalyzing(true)
    setError(null)
    setAnalysisData(null)

    try {
      const response = await fetch('/api/competitive-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobTitle: targetJobTitle,
          company: targetCompany,
          resumeData
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Analysis failed')
      }

      setAnalysisData(result.analysis)
    } catch (err) {
      console.error('Competitive analysis error:', err)
      setError(err.message)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const renderAnalysisContent = () => {
    if (!analysisData) return null

    const { analysis, confidence, dataSources, fallback } = analysisData

    return (
      <div className="space-y-6">
        {/* Analysis Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              Analysis: {targetJobTitle} at {targetCompany}
            </h3>
            <p className="text-sm text-muted-foreground">
              Confidence: {Math.round(confidence * 100)}%
            </p>
          </div>
          <div className="flex items-center gap-2">
            {fallback && (
              <Badge variant="secondary" className="text-xs">
                <AlertCircle className="h-3 w-3 mr-1" />
                Fallback Data
              </Badge>
            )}
            <Badge variant={confidence > 0.7 ? "default" : "secondary"}>
              {confidence > 0.7 ? "High Confidence" : "Moderate Confidence"}
            </Badge>
          </div>
        </div>

        {/* Data Sources */}
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-500" />
            <span className="text-sm">Job Postings</span>
            <CheckCircle className={`h-4 w-4 ${dataSources.jobPostings ? 'text-green-500' : 'text-gray-400'}`} />
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-500" />
            <span className="text-sm">Company Insights</span>
            <CheckCircle className={`h-4 w-4 ${dataSources.companyInsights ? 'text-green-500' : 'text-gray-400'}`} />
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="text-sm">Market Trends</span>
            <CheckCircle className={`h-4 w-4 ${dataSources.marketTrends ? 'text-green-500' : 'text-gray-400'}`} />
          </div>
        </div>

        {/* Analysis Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="skills">Skills Gap</TabsTrigger>
            <TabsTrigger value="culture">Culture Fit</TabsTrigger>
            <TabsTrigger value="recommendations">Action Plan</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Market Competitiveness
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Overall Competitiveness</span>
                      <span>7/10</span>
                    </div>
                    <Progress value={70} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Strengths:</span>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Relevant technical skills</li>
                        <li>Strong project experience</li>
                        <li>Good educational background</li>
                      </ul>
                    </div>
                    <div>
                      <span className="font-medium">Areas to Improve:</span>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Cloud platform experience</li>
                        <li>Leadership experience</li>
                        <li>Industry-specific knowledge</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Skills Gap Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Missing Technical Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="destructive">AWS/Azure</Badge>
                      <Badge variant="destructive">Kubernetes</Badge>
                      <Badge variant="destructive">GraphQL</Badge>
                      <Badge variant="destructive">Microservices</Badge>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Recommended Learning Path</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Complete AWS Cloud Practitioner certification</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Build a microservices project</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Learn containerization with Docker</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="culture" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Company Culture Fit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Company Values Alignment</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Innovation</span>
                        <div className="flex items-center gap-2">
                          <Progress value={85} className="w-20 h-2" />
                          <span className="text-sm">85%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Collaboration</span>
                        <div className="flex items-center gap-2">
                          <Progress value={70} className="w-20 h-2" />
                          <span className="text-sm">70%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Growth Mindset</span>
                        <div className="flex items-center gap-2">
                          <Progress value={90} className="w-20 h-2" />
                          <span className="text-sm">90%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Culture Insights</h4>
                    <p className="text-sm text-muted-foreground">
                      {targetCompany} values innovation, collaboration, and continuous learning. 
                      Your background shows strong alignment with these values, particularly 
                      in your project work and learning initiatives.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Action Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Immediate Actions (1-2 weeks)</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span className="text-sm">Update resume with cloud platform keywords</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span className="text-sm">Research {targetCompany}'s recent projects and technologies</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
                        <span className="text-sm">Connect with current employees on LinkedIn</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Medium-term Goals (1-3 months)</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm">Complete relevant certifications</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm">Build a portfolio project using their tech stack</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm">Attend industry events and conferences</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Raw Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Detailed Analysis</CardTitle>
            <CardDescription>
              Full AI-generated analysis based on market research
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-lg">
                {analysis}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Competitive Analysis
        </CardTitle>
        <CardDescription>
          Analyze job market trends and company insights for your target role
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Input Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="jobTitle">Target Job Title</Label>
            <Input
              id="jobTitle"
              placeholder="e.g., Software Engineer, Product Manager"
              value={targetJobTitle}
              onChange={(e) => setTargetJobTitle(e.target.value)}
              disabled={isAnalyzing}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Target Company</Label>
            <Input
              id="company"
              placeholder="e.g., Google, Microsoft, Amazon"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              disabled={isAnalyzing}
            />
          </div>
        </div>

        {/* Analyze Button */}
        <Button 
          onClick={analyzeCompetition} 
          disabled={isAnalyzing || !targetJobTitle.trim() || !targetCompany.trim()}
          className="w-full"
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Analyzing Market...
            </>
          ) : (
            <>
              <Search className="h-4 w-4 mr-2" />
              Analyze Competition
            </>
          )}
        </Button>

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm text-destructive">{error}</span>
          </div>
        )}

        {/* Analysis Results */}
        {renderAnalysisContent()}
      </CardContent>
    </Card>
  )
}
