"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ATSAnalyzer } from "./ats-analyzer"
import { Shield, FileText } from "lucide-react"

// Example component showing how to integrate ATS Analyzer into existing resume builder
export function ATSIntegrationExample({ resumeData }) {
  const [showATSAnalysis, setShowATSAnalysis] = useState(false)

  return (
    <div className="space-y-4">
      {/* ATS Analysis Button */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            ATS Compatibility Check
          </CardTitle>
          <CardDescription>
            Ensure your resume passes through Applicant Tracking Systems
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-foreground">
                Get detailed feedback on keyword optimization, formatting, and readability
              </p>
              <p className="text-xs text-muted-foreground">
                Analyzes 5 key areas: Keywords, Formatting, Readability, Structure, and Content
              </p>
            </div>
            <Button 
              onClick={() => setShowATSAnalysis(!showATSAnalysis)}
              variant="outline"
              className="ml-4"
            >
              <Shield className="h-4 w-4 mr-2" />
              {showATSAnalysis ? 'Hide Analysis' : 'Check ATS Score'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ATS Analysis Component */}
      {showATSAnalysis && (
        <ATSAnalyzer 
          resumeData={resumeData} 
          onClose={() => setShowATSAnalysis(false)}
        />
      )}

      {/* Quick ATS Tips */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            Quick ATS Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Keywords</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Use action verbs (achieved, implemented, managed)</li>
                <li>• Include industry-specific terms</li>
                <li>• Match job posting keywords</li>
                <li>• Add technical skills and tools</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Formatting</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Use standard fonts (Arial, Calibri)</li>
                <li>• Avoid tables and graphics</li>
                <li>• Use bullet points for lists</li>
                <li>• Keep consistent date formatting</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ATSIntegrationExample
