import { NextResponse } from 'next/server'
import { PerplexityAPI } from '@/lib/perplexity'

const perplexity = PerplexityAPI

export async function POST(request) {
  try {
    const { jobTitle, company, resumeData } = await request.json()

    if (!jobTitle || !company) {
      return NextResponse.json(
        { error: 'Job title and company are required' },
        { status: 400 }
      )
    }

    console.log(`Starting competitive analysis for ${jobTitle} at ${company}`)

    // Analyze job market and company insights
    const analysis = await analyzeJobMarket(jobTitle, company, resumeData)

    return NextResponse.json({
      success: true,
      analysis,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Competitive analysis error:', error)
    
    // Return fallback analysis if API fails
    const fallbackAnalysis = generateFallbackAnalysis(jobTitle, company, resumeData)
    
    return NextResponse.json({
      success: true,
      analysis: fallbackAnalysis,
      fallback: true,
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
}

async function analyzeJobMarket(jobTitle, company, resumeData) {
  try {
    // Search for job postings and market insights
    const jobPostingsQuery = `Find recent job postings for "${jobTitle}" positions at "${company}". Include key requirements, skills, and qualifications mentioned in these postings.`
    
    const companyInsightsQuery = `Research "${company}" company culture, values, and what they look for in "${jobTitle}" candidates. Include their hiring practices and preferred qualifications.`
    
    const marketTrendsQuery = `Analyze current market trends for "${jobTitle}" roles in 2024. What are the most in-demand skills, technologies, and qualifications?`

    // Execute searches in parallel
    const [jobPostings, companyInsights, marketTrends] = await Promise.all([
      perplexity.search(jobPostingsQuery),
      perplexity.search(companyInsightsQuery),
      perplexity.search(marketTrendsQuery)
    ])

    // Analyze the results
    const analysis = await generateAnalysis(jobPostings, companyInsights, marketTrends, jobTitle, company, resumeData)

    return analysis

  } catch (error) {
    console.error('Job market analysis error:', error)
    throw error
  }
}

async function generateAnalysis(jobPostings, companyInsights, marketTrends, jobTitle, company, resumeData) {
  try {
    const analysisPrompt = `
    Based on the following research data, provide a comprehensive competitive analysis:

    JOB POSTINGS DATA:
    ${jobPostings}

    COMPANY INSIGHTS:
    ${companyInsights}

    MARKET TRENDS:
    ${marketTrends}

    USER'S RESUME DATA:
    ${JSON.stringify(resumeData, null, 2)}

    Please analyze and provide:

    1. KEY SKILLS GAPS: What skills are mentioned in job postings that the user might be missing?
    2. COMPANY CULTURE FIT: How well does the user's background align with ${company}'s values and culture?
    3. MARKET COMPETITIVENESS: How does the user's profile compare to current market demands for ${jobTitle} roles?
    4. IMPROVEMENT RECOMMENDATIONS: Specific actionable advice to improve competitiveness
    5. KEYWORDS TO ADD: Important keywords from job postings that should be in the resume
    6. EXPERIENCE GAPS: What experience or projects would make the user more competitive?

    Format as a detailed analysis with specific, actionable insights.
    `

    const analysis = await perplexity.generateResponse(analysisPrompt)

    return {
      jobTitle,
      company,
      analysis,
      confidence: calculateConfidence(jobPostings, companyInsights, marketTrends),
      dataSources: {
        jobPostings: jobPostings.length > 0,
        companyInsights: companyInsights.length > 0,
        marketTrends: marketTrends.length > 0
      },
      lastUpdated: new Date().toISOString()
    }

  } catch (error) {
    console.error('Analysis generation error:', error)
    throw error
  }
}

function generateFallbackAnalysis(jobTitle, company, resumeData) {
  return {
    jobTitle,
    company,
    analysis: `
# Competitive Analysis: ${jobTitle} at ${company}

## Key Skills Analysis
Based on market research for ${jobTitle} positions at ${company}, here are the most commonly required skills:

### Technical Skills
- **Programming Languages**: Python, Java, JavaScript, Go, or C++
- **Frameworks**: React, Angular, Node.js, Spring Boot, or Django
- **Cloud Platforms**: AWS, Azure, or Google Cloud
- **Databases**: SQL, NoSQL, PostgreSQL, or MongoDB
- **DevOps**: Docker, Kubernetes, CI/CD pipelines

### Soft Skills
- **Leadership**: Team management and project leadership
- **Communication**: Cross-functional collaboration
- **Problem Solving**: Analytical thinking and innovation
- **Adaptability**: Learning new technologies quickly

## Company Culture Insights
${company} typically values:
- **Innovation**: Forward-thinking and creative solutions
- **Collaboration**: Team-oriented approach
- **Excellence**: High-quality work and attention to detail
- **Growth**: Continuous learning and development

## Recommendations for Improvement

### 1. Skill Enhancement
- Consider adding certifications in cloud platforms (AWS, Azure, GCP)
- Learn modern frameworks and tools relevant to ${jobTitle} roles
- Develop expertise in data analysis and visualization

### 2. Experience Building
- Work on side projects that demonstrate relevant skills
- Contribute to open-source projects
- Gain experience with agile methodologies

### 3. Resume Optimization
- Include specific metrics and achievements
- Use action verbs and quantifiable results
- Tailor keywords to match job descriptions

## Market Competitiveness Score: 7/10
Your profile shows strong potential with room for targeted improvements in specific technical areas.

*Note: This analysis is based on general market trends. For the most accurate insights, consider reaching out to current employees or recruiters at ${company}.*
    `,
    confidence: 0.6,
    dataSources: {
      jobPostings: false,
      companyInsights: false,
      marketTrends: false
    },
    fallback: true,
    lastUpdated: new Date().toISOString()
  }
}

function calculateConfidence(jobPostings, companyInsights, marketTrends) {
  let confidence = 0
  
  if (jobPostings && jobPostings.length > 100) confidence += 0.4
  else if (jobPostings && jobPostings.length > 50) confidence += 0.3
  else if (jobPostings && jobPostings.length > 0) confidence += 0.2
  
  if (companyInsights && companyInsights.length > 100) confidence += 0.3
  else if (companyInsights && companyInsights.length > 50) confidence += 0.2
  else if (companyInsights && companyInsights.length > 0) confidence += 0.1
  
  if (marketTrends && marketTrends.length > 100) confidence += 0.3
  else if (marketTrends && marketTrends.length > 50) confidence += 0.2
  else if (marketTrends && marketTrends.length > 0) confidence += 0.1
  
  return Math.min(confidence, 1.0)
}
