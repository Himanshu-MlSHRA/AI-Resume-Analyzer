"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Search, 
  Target, 
  TrendingUp, 
  Lightbulb, 
  CheckCircle,
  AlertCircle,
  Briefcase,
  DollarSign,
  Users
} from "lucide-react"

export function SkillSuggestions({ resumeData, onSkillsUpdate }) {
  const [jobMatches, setJobMatches] = useState([])
  const [skillGaps, setSkillGaps] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchJob, setSearchJob] = useState("")

  const analyzeJobMatches = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          resumeData, 
          requestType: "job-match" 
        }),
      })

      if (!response.ok) {
        throw new Error("Analysis failed")
      }

      const data = await response.json()
      setJobMatches(data.jobMatches || [])
      setSkillGaps(data.skillGaps || [])
    } catch (err) {
      console.error("Job matching error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (resumeData && resumeData.skills && resumeData.skills.length > 0) {
      analyzeJobMatches()
    }
  }, [resumeData])

  const addSkillToResume = (skill) => {
    if (onSkillsUpdate && resumeData.skills) {
      const updatedSkills = [...resumeData.skills, skill]
      onSkillsUpdate(updatedSkills)
    }
  }

  const filteredJobMatches = jobMatches.filter(match =>
    match.jobTitle.toLowerCase().includes(searchJob.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Job Search */}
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
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="job-search">Search for specific job titles</Label>
              <Input
                id="job-search"
                placeholder="e.g., Software Developer, Data Scientist..."
                value={searchJob}
                onChange={(e) => setSearchJob(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <Button onClick={analyzeJobMatches} disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <div className="animate-spin mr-2">
                    <Target className="h-4 w-4" />
                  </div>
                  Analyzing...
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

      {/* Job Matches */}
      {filteredJobMatches.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-accent" />
            Job Matches ({filteredJobMatches.length})
          </h3>
          
          <div className="grid gap-4">
            {filteredJobMatches.map((match, index) => (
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
                    {/* Matched Skills */}
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Your Matching Skills ({match.matchedSkills.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {match.matchedSkills.map((skill, skillIndex) => (
                          <Badge key={skillIndex} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {/* Missing Skills */}
                    {match.missingSkills.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                          Skills to Develop ({match.missingSkills.length})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {match.missingSkills.slice(0, 8).map((skill, skillIndex) => (
                            <Badge 
                              key={skillIndex} 
                              variant="destructive" 
                              className="text-xs cursor-pointer hover:bg-destructive/80"
                              onClick={() => addSkillToResume(skill)}
                            >
                              + {skill}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Click on skills to add them to your resume
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Skill Gaps */}
      {skillGaps.length > 0 && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-accent" />
              Priority Skill Gaps
            </CardTitle>
            <CardDescription>
              Focus on these skills to improve your job match scores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {skillGaps.map((gap, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{gap.skill}</p>
                    <p className="text-xs text-muted-foreground">{gap.suggestion}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => addSkillToResume(gap.skill)}
                    className="text-xs"
                  >
                    Add Skill
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Matches */}
      {!isLoading && jobMatches.length === 0 && resumeData.skills && resumeData.skills.length > 0 && (
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Job Matches Found</h3>
              <p className="text-muted-foreground mb-4">
                Your current skills don't match common job requirements. Let's fix that!
              </p>
              <Button onClick={analyzeJobMatches} variant="outline">
                <Target className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty Skills */}
      {(!resumeData.skills || resumeData.skills.length === 0) && (
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Add Skills First</h3>
              <p className="text-muted-foreground">
                Add some skills to your resume to see job matches and skill suggestions
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
