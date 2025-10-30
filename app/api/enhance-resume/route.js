import { NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import PerplexityService from '@/lib/perplexity'

// Enhance resume point with real-time research
export async function POST(request) {
  try {
    // For now, skip authentication to allow testing
    // TODO: Re-enable authentication in production
    /*
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Access token required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)
    */

    const { weakPoint, jobTitle, industry, researchType = 'enhance' } = await request.json()

    if (!weakPoint || !jobTitle) {
      return NextResponse.json(
        { error: 'Weak point and job title are required' },
        { status: 400 }
      )
    }

    let result

    // Try Perplexity API first, fallback to built-in enhancement if it fails
    if (PerplexityService.isAvailable()) {
      try {
        if (researchType === 'enhance') {
          // Enhance specific resume point
          result = await PerplexityService.enhanceResumePoint(weakPoint, jobTitle, industry)
        } else if (researchType === 'trends') {
          // Research industry trends
          result = await PerplexityService.researchIndustryTrends(jobTitle, industry)
        } else {
          return NextResponse.json(
            { error: 'Invalid research type. Use "enhance" or "trends"' },
            { status: 400 }
          )
        }
      } catch (error) {
        console.log('Perplexity API failed, using fallback enhancement:', error.message)
        result = generateFallbackResearchResult(weakPoint, jobTitle, industry, researchType)
      }
    } else {
      console.log('Perplexity API not available, using fallback enhancement')
      result = generateFallbackResearchResult(weakPoint, jobTitle, industry, researchType)
    }

    return NextResponse.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Resume enhancement error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to enhance resume point' },
      { status: 500 }
    )
  }
}

// Generate fallback research result when external API fails
function generateFallbackResearchResult(weakPoint, jobTitle, industry, researchType) {
  if (researchType === 'enhance') {
    // Extract key elements from the original weak point
    const originalWords = weakPoint.toLowerCase().split(' ')
    const hasManaged = originalWords.includes('managed') || originalWords.includes('manage')
    const hasLed = originalWords.includes('led') || originalWords.includes('lead')
    const hasDeveloped = originalWords.includes('developed') || originalWords.includes('develop')
    const hasBuilt = originalWords.includes('built') || originalWords.includes('build')
    const hasCreated = originalWords.includes('created') || originalWords.includes('create')
    const hasSocialMedia = originalWords.includes('social') && originalWords.includes('media')
    
    let enhancedVersions = []
    
    if (hasSocialMedia) {
      enhancedVersions = [
        `Successfully managed social media presence resulting in [X% increase in engagement] and [specific follower growth]`,
        `Effectively managed social media accounts that achieved [specific metrics] and improved [measurable outcomes]`,
        `Led social media strategy that delivered [quantifiable results] and enhanced [specific brand metrics]`,
        `Managed social media campaigns with focus on [specific objectives] and achieved [measurable success]`,
        `Oversaw social media management that resulted in [specific achievements] and [quantifiable improvements]`
      ]
    } else if (hasManaged) {
      enhancedVersions = [
        `Successfully managed [specific team/project] resulting in [quantifiable improvement] and [specific outcome]`,
        `Effectively managed [team size/scope] while achieving [specific metrics] and maintaining [quality standards]`,
        `Led management of [project/team] that delivered [specific results] and improved [measurable outcome]`,
        `Managed [specific responsibilities] with focus on [key objectives] and achieved [quantifiable success]`,
        `Oversaw management of [scope] that resulted in [specific achievements] and [measurable improvements]`
      ]
    } else if (hasLed) {
      enhancedVersions = [
        `Successfully led [specific initiative] that achieved [quantifiable results] and [specific outcomes]`,
        `Effectively led [team/project] resulting in [measurable improvements] and [specific achievements]`,
        `Led [specific scope] with focus on [key objectives] and delivered [quantifiable success]`,
        `Directed leadership of [project/team] that accomplished [specific results] and [measurable outcomes]`,
        `Provided leadership for [scope] that resulted in [specific achievements] and [quantifiable improvements]`
      ]
    } else if (hasDeveloped || hasBuilt || hasCreated) {
      enhancedVersions = [
        `Successfully developed [specific solution] that achieved [quantifiable results] and [specific outcomes]`,
        `Effectively built [specific product/solution] resulting in [measurable improvements] and [specific achievements]`,
        `Created [specific deliverable] with focus on [key objectives] and delivered [quantifiable success]`,
        `Developed [specific solution] that accomplished [specific results] and [measurable outcomes]`,
        `Built [specific product] that resulted in [specific achievements] and [quantifiable improvements]`
      ]
    } else {
      enhancedVersions = [
        `Enhanced the original statement by adding specific metrics and quantifiable results to demonstrate impact`,
        `Strengthened the description with concrete achievements and measurable outcomes`,
        `Improved the statement by including specific details about scope, results, and accomplishments`,
        `Amplified the original meaning with quantifiable data and specific achievements`,
        `Enhanced the description with measurable results and concrete examples of success`
      ]
    }
    
    return {
      analysis: `Your current point "${weakPoint}" has good potential but can be amplified with specific details and quantifiable achievements while preserving the original meaning.`,
      enhancedVersions: enhancedVersions.join('\n'),
      keyMetrics: "Focus on including specific numbers: percentages (25% improvement), dollar amounts ($50K savings), time frames (3-month project), team sizes (5-person team), or other quantifiable results",
      industryKeywords: `${jobTitle}, leadership, strategy, optimization, efficiency, collaboration, results, innovation, management, analytics`,
      actionVerbs: "achieved, implemented, led, managed, optimized, collaborated, delivered, enhanced, streamlined, developed",
      source: 'fallback'
    }
  } else if (researchType === 'trends') {
    return {
      inDemandSkills: `For ${jobTitle} roles in ${industry}, key in-demand skills include: strategic planning, data analytics, digital transformation, project management, cross-functional collaboration, process improvement, and technology integration. Focus on developing expertise in automation tools, customer experience optimization, and agile methodologies.`,
      keyMetrics: `Important metrics for ${jobTitle} positions include: ROI improvements (15-30%), cost reduction percentages, project completion rates, team productivity gains, customer satisfaction scores, and process efficiency improvements. Quantify achievements with specific numbers whenever possible.`,
      terminology: `Industry-standard terminology includes: strategic initiatives, stakeholder engagement, process optimization, data-driven decision making, cross-functional collaboration, performance metrics, business intelligence, digital transformation, customer experience, and operational excellence.`,
      developments: `Recent developments in ${industry} focus on digital transformation, AI-powered analytics, remote work optimization, sustainable business practices, customer-centric approaches, and agile project management. Stay current with emerging technologies and best practices in your field.`,
      source: 'fallback'
    }
  }
  
  return {
    error: 'Invalid research type',
    source: 'fallback'
  }
}
