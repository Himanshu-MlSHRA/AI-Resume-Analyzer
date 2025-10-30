import { NextResponse } from "next/server"
import { analyzeATSCompatibility } from "@/lib/ats-score-simulator"

export async function POST(request) {
  try {
    const { resumeData, targetJob = null, jobDescription = '' } = await request.json()
    
    if (!resumeData) {
      return NextResponse.json({ 
        error: "Resume data is required",
        analysis: null
      }, { status: 400 })
    }

    // Perform ATS analysis (enhanced with job description & target job)
    const analysis = analyzeATSCompatibility(resumeData, { jobDescription, targetJob })

    // If target job is provided, enhance analysis with job-specific insights
    if (targetJob) {
      analysis.targetJobInsights = generateJobSpecificInsights(resumeData, targetJob)
    }

    return NextResponse.json({ 
      analysis,
      message: "ATS compatibility analysis completed successfully"
    })
  } catch (error) {
    console.error("ATS analysis error:", error)
    
    return NextResponse.json(
      { 
        error: error.message || "Failed to analyze ATS compatibility",
        analysis: null
      },
      { status: 500 }
    )
  }
}

// Generate job-specific insights for ATS optimization
function generateJobSpecificInsights(resumeData, targetJob) {
  const insights = {
    jobTitle: targetJob,
    recommendations: [],
    missingKeywords: [],
    industryAlignment: 'unknown'
  }

  // Common job-specific keywords
  const jobKeywords = {
    'software engineer': ['programming', 'development', 'coding', 'algorithms', 'debugging', 'testing'],
    'data scientist': ['machine learning', 'statistics', 'python', 'r', 'sql', 'analytics'],
    'product manager': ['strategy', 'roadmap', 'stakeholders', 'metrics', 'user experience', 'agile'],
    'marketing manager': ['campaigns', 'branding', 'digital marketing', 'seo', 'analytics', 'content'],
    'sales manager': ['revenue', 'clients', 'negotiation', 'crm', 'targets', 'relationships'],
    'project manager': ['planning', 'budget', 'timeline', 'resources', 'risk management', 'delivery']
  }

  const jobKey = targetJob.toLowerCase()
  const relevantKeywords = jobKeywords[jobKey] || []

  if (relevantKeywords.length > 0) {
    const allText = extractAllText(resumeData).toLowerCase()
    const missingKeywords = relevantKeywords.filter(keyword => 
      !allText.includes(keyword.toLowerCase())
    )

    insights.missingKeywords = missingKeywords.slice(0, 5)
    insights.recommendations.push(`Add these job-specific keywords: ${missingKeywords.slice(0, 3).join(', ')}`)
  }

  // Industry alignment check
  const industryKeywords = {
    'technology': ['software', 'tech', 'digital', 'innovation', 'platform'],
    'finance': ['financial', 'banking', 'investment', 'risk', 'compliance'],
    'healthcare': ['medical', 'health', 'patient', 'clinical', 'pharmaceutical'],
    'education': ['teaching', 'learning', 'curriculum', 'academic', 'student']
  }

  const allText = extractAllText(resumeData).toLowerCase()
  let bestMatch = 'general'
  let maxMatches = 0

  Object.entries(industryKeywords).forEach(([industry, keywords]) => {
    const matches = keywords.filter(keyword => allText.includes(keyword.toLowerCase())).length
    if (matches > maxMatches) {
      maxMatches = matches
      bestMatch = industry
    }
  })

  insights.industryAlignment = bestMatch
  insights.recommendations.push(`Your resume aligns with the ${bestMatch} industry`)

  return insights
}

// Helper function to extract all text from resume data
function extractAllText(resumeData) {
  let text = ''
  
  if (resumeData.personal) {
    Object.values(resumeData.personal).forEach(value => {
      if (typeof value === 'string') text += value + ' '
    })
  }
  
  if (resumeData.experience) {
    resumeData.experience.forEach(exp => {
      Object.values(exp).forEach(value => {
        if (typeof value === 'string') text += value + ' '
      })
    })
  }
  
  if (resumeData.education) {
    resumeData.education.forEach(edu => {
      Object.values(edu).forEach(value => {
        if (typeof value === 'string') text += value + ' '
      })
    })
  }
  
  if (resumeData.skills) {
    text += resumeData.skills.join(' ') + ' '
  }
  
  return text.trim()
}
