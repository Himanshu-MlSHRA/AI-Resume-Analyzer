import { NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { 
  JOB_SKILLS_DATABASE, 
  findMatchingJobs,
  getJobSkills,
  getCareerPath,
  getIndustryInsights
} from '@/lib/job-skills-database'

// Enhanced job matching with detailed analysis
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

    const { 
      skills = [], 
      jobTitle = null, 
      industry = null, 
      experienceLevel = null,
      location = null 
    } = await request.json()

    if (!skills || skills.length === 0) {
      return NextResponse.json(
        { error: 'Skills are required for job matching' },
        { status: 400 }
      )
    }

    // Find matching jobs
    const jobMatches = findMatchingJobs(skills)
    
    // Enhanced analysis for each match
    const enhancedMatches = jobMatches.slice(0, 10).map(match => {
      const jobData = getJobSkills(match.jobKey)
      if (!jobData) return match

      // Calculate detailed skill analysis
      const skillAnalysis = analyzeSkillMatch(skills, jobData)
      
      // Get career progression
      const careerPath = getCareerPath(match.jobKey)
      
      // Get industry insights
      const industryInsights = getIndustryInsights(jobData.industries[0])
      
      // Calculate learning recommendations
      const learningRecommendations = generateLearningRecommendations(
        skillAnalysis.missingSkills,
        jobData,
        experienceLevel
      )

      return {
        ...match,
        jobTitle: jobData.title,
        description: jobData.description,
        salaryRange: jobData.salaryRange,
        industries: jobData.industries,
        requiredSkills: jobData.requiredSkills,
        preferredSkills: jobData.preferredSkills,
        skillAnalysis,
        careerPath,
        industryInsights,
        learningRecommendations,
        matchDetails: {
          requiredSkillsMatch: skillAnalysis.requiredMatch,
          preferredSkillsMatch: skillAnalysis.preferredMatch,
          overallCompatibility: calculateOverallCompatibility(skillAnalysis),
          skillGaps: skillAnalysis.missingSkills.length,
          strengths: skillAnalysis.strengths
        }
      }
    })

    // Generate skill development roadmap
    const skillRoadmap = generateSkillRoadmap(skills, enhancedMatches)
    
    // Generate industry insights
    const industryAnalysis = generateIndustryAnalysis(enhancedMatches, industry)
    
    // Generate salary insights
    const salaryInsights = generateSalaryInsights(enhancedMatches, location)

    return NextResponse.json({
      success: true,
      data: {
        jobMatches: enhancedMatches,
        skillRoadmap,
        industryAnalysis,
        salaryInsights,
        summary: {
          totalMatches: enhancedMatches.length,
          topMatch: enhancedMatches[0],
          averageMatchScore: enhancedMatches.reduce((sum, match) => sum + match.matchScore, 0) / enhancedMatches.length,
          skillGaps: enhancedMatches[0]?.skillAnalysis?.missingSkills?.length || 0
        }
      },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Job matching error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to analyze job matches' },
      { status: 500 }
    )
  }
}

// Analyze skill match in detail
function analyzeSkillMatch(userSkills, jobData) {
  const userSkillsLower = userSkills.map(skill => skill.toLowerCase())
  
  // Check required skills
  const requiredMatch = jobData.requiredSkills.filter(required => 
    userSkillsLower.some(userSkill => 
      userSkill.includes(required.toLowerCase()) ||
      required.toLowerCase().includes(userSkill)
    )
  )
  
  // Check preferred skills
  const preferredMatch = jobData.preferredSkills.filter(preferred => 
    userSkillsLower.some(userSkill => 
      userSkill.includes(preferred.toLowerCase()) ||
      preferred.toLowerCase().includes(userSkill)
    )
  )
  
  // Find missing skills
  const missingRequired = jobData.requiredSkills.filter(required => 
    !userSkillsLower.some(userSkill => 
      userSkill.includes(required.toLowerCase()) ||
      required.toLowerCase().includes(userSkill)
    )
  )
  
  const missingPreferred = jobData.preferredSkills.filter(preferred => 
    !userSkillsLower.some(userSkill => 
      userSkill.includes(preferred.toLowerCase()) ||
      preferred.toLowerCase().includes(userSkill)
    )
  )
  
  // Identify strengths
  const strengths = userSkills.filter(skill => 
    jobData.requiredSkills.some(required => 
      skill.toLowerCase().includes(required.toLowerCase()) ||
      required.toLowerCase().includes(skill.toLowerCase())
    )
  )
  
  return {
    requiredMatch: requiredMatch.length,
    requiredTotal: jobData.requiredSkills.length,
    preferredMatch: preferredMatch.length,
    preferredTotal: jobData.preferredSkills.length,
    missingSkills: [...missingRequired, ...missingPreferred.slice(0, 5)],
    strengths,
    matchPercentage: Math.round(((requiredMatch.length / jobData.requiredSkills.length) * 0.7 + 
                                (preferredMatch.length / jobData.preferredSkills.length) * 0.3) * 100)
  }
}

// Generate learning recommendations
function generateLearningRecommendations(missingSkills, jobData, experienceLevel) {
  const recommendations = []
  
  missingSkills.slice(0, 5).forEach(skill => {
    const category = categorizeSkill(skill)
    const difficulty = getSkillDifficulty(skill, experienceLevel)
    
    recommendations.push({
      skill,
      category,
      difficulty,
      priority: getSkillPriority(skill, jobData),
      resources: getLearningResources(skill, category),
      timeline: getLearningTimeline(difficulty, experienceLevel),
      projects: getProjectSuggestions(skill, category)
    })
  })
  
  return recommendations.sort((a, b) => b.priority - a.priority)
}

// Generate skill development roadmap
function generateSkillRoadmap(userSkills, jobMatches) {
  const allMissingSkills = new Set()
  const skillCategories = new Map()
  
  jobMatches.forEach(match => {
    match.skillAnalysis.missingSkills.forEach(skill => {
      allMissingSkills.add(skill)
      const category = categorizeSkill(skill)
      if (!skillCategories.has(category)) {
        skillCategories.set(category, [])
      }
      skillCategories.get(category).push(skill)
    })
  })
  
  const roadmap = Array.from(skillCategories.entries()).map(([category, skills]) => ({
    category,
    skills: skills.slice(0, 5),
    priority: getCategoryPriority(category, jobMatches),
    timeline: getCategoryTimeline(category),
    resources: getCategoryResources(category)
  }))
  
  return roadmap.sort((a, b) => b.priority - a.priority)
}

// Generate industry analysis
function generateIndustryAnalysis(jobMatches, targetIndustry) {
  const industryStats = new Map()
  
  jobMatches.forEach(match => {
    match.industries.forEach(industry => {
      if (!industryStats.has(industry)) {
        industryStats.set(industry, {
          count: 0,
          totalSalary: 0,
          skills: new Set(),
          jobTitles: new Set()
        })
      }
      
      const stats = industryStats.get(industry)
      stats.count++
      stats.totalSalary += (match.salaryRange.min + match.salaryRange.max) / 2
      match.requiredSkills.forEach(skill => stats.skills.add(skill))
      stats.jobTitles.add(match.jobTitle)
    })
  })
  
  return Array.from(industryStats.entries()).map(([industry, stats]) => ({
    industry,
    jobCount: stats.count,
    averageSalary: Math.round(stats.totalSalary / stats.count),
    topSkills: Array.from(stats.skills).slice(0, 10),
    jobTitles: Array.from(stats.jobTitles).slice(0, 5),
    growth: getIndustryGrowth(industry)
  }))
}

// Generate salary insights
function generateSalaryInsights(jobMatches, location) {
  const salaries = jobMatches.map(match => ({
    jobTitle: match.jobTitle,
    min: match.salaryRange.min,
    max: match.salaryRange.max,
    average: (match.salaryRange.min + match.salaryRange.max) / 2,
    matchScore: match.matchScore
  }))
  
  const averageSalary = salaries.reduce((sum, s) => sum + s.average, 0) / salaries.length
  
  return {
    averageSalary: Math.round(averageSalary),
    salaryRange: {
      min: Math.min(...salaries.map(s => s.min)),
      max: Math.max(...salaries.map(s => s.max))
    },
    topPayingJobs: salaries
      .sort((a, b) => b.average - a.average)
      .slice(0, 5),
    salaryByMatch: salaries.map(s => ({
      jobTitle: s.jobTitle,
      salary: s.average,
      matchScore: s.matchScore
    }))
  }
}

// Helper functions
function categorizeSkill(skill) {
  const skillLower = skill.toLowerCase()
  
  if (skillLower.includes('javascript') || skillLower.includes('python') || skillLower.includes('java')) {
    return 'Programming Languages'
  } else if (skillLower.includes('react') || skillLower.includes('angular') || skillLower.includes('vue')) {
    return 'Frontend Frameworks'
  } else if (skillLower.includes('node') || skillLower.includes('express') || skillLower.includes('django')) {
    return 'Backend Frameworks'
  } else if (skillLower.includes('aws') || skillLower.includes('azure') || skillLower.includes('gcp')) {
    return 'Cloud Platforms'
  } else if (skillLower.includes('docker') || skillLower.includes('kubernetes')) {
    return 'DevOps'
  } else if (skillLower.includes('sql') || skillLower.includes('mongodb') || skillLower.includes('postgresql')) {
    return 'Databases'
  } else if (skillLower.includes('leadership') || skillLower.includes('management')) {
    return 'Leadership'
  } else if (skillLower.includes('communication') || skillLower.includes('collaboration')) {
    return 'Soft Skills'
  } else {
    return 'Other'
  }
}

function getSkillDifficulty(skill, experienceLevel) {
  const skillLower = skill.toLowerCase()
  
  if (skillLower.includes('leadership') || skillLower.includes('management')) {
    return experienceLevel === 'senior' ? 'medium' : 'hard'
  } else if (skillLower.includes('aws') || skillLower.includes('kubernetes')) {
    return 'hard'
  } else if (skillLower.includes('javascript') || skillLower.includes('python')) {
    return 'medium'
  } else {
    return 'easy'
  }
}

function getSkillPriority(skill, jobData) {
  const isRequired = jobData.requiredSkills.includes(skill)
  const isPreferred = jobData.preferredSkills.includes(skill)
  
  if (isRequired) return 10
  if (isPreferred) return 7
  return 5
}

function getLearningResources(skill, category) {
  const resources = {
    'Programming Languages': [
      'Codecademy', 'freeCodeCamp', 'Coursera', 'Udemy'
    ],
    'Frontend Frameworks': [
      'Official documentation', 'YouTube tutorials', 'Stack Overflow'
    ],
    'Backend Frameworks': [
      'Official docs', 'GitHub examples', 'Medium articles'
    ],
    'Cloud Platforms': [
      'AWS Training', 'Azure Learn', 'Google Cloud Training'
    ],
    'DevOps': [
      'Docker docs', 'Kubernetes tutorials', 'DevOps courses'
    ],
    'Databases': [
      'SQL tutorials', 'MongoDB University', 'Database courses'
    ],
    'Leadership': [
      'Leadership books', 'Management courses', 'Mentorship programs'
    ],
    'Soft Skills': [
      'Communication courses', 'Teamwork workshops', 'Public speaking'
    ]
  }
  
  return resources[category] || ['Online courses', 'Tutorials', 'Practice projects']
}

function getLearningTimeline(difficulty, experienceLevel) {
  const baseTime = {
    'easy': 2,
    'medium': 4,
    'hard': 8
  }
  
  const multiplier = experienceLevel === 'senior' ? 0.7 : 
                   experienceLevel === 'mid' ? 1 : 1.5
  
  return Math.round(baseTime[difficulty] * multiplier)
}

function getProjectSuggestions(skill, category) {
  const projects = {
    'Programming Languages': [
      'Build a personal website',
      'Create a calculator app',
      'Develop a todo list application'
    ],
    'Frontend Frameworks': [
      'Build a portfolio website',
      'Create a weather app',
      'Develop a blog platform'
    ],
    'Backend Frameworks': [
      'Build a REST API',
      'Create a user authentication system',
      'Develop a microservice'
    ],
    'Cloud Platforms': [
      'Deploy a web application',
      'Set up a database in the cloud',
      'Create a serverless function'
    ],
    'DevOps': [
      'Containerize an application',
      'Set up CI/CD pipeline',
      'Configure monitoring'
    ]
  }
  
  return projects[category] || ['Practice projects', 'Open source contributions', 'Personal portfolio']
}

function getCategoryPriority(category, jobMatches) {
  const categoryCount = jobMatches.reduce((count, match) => {
    return count + match.skillAnalysis.missingSkills.filter(skill => 
      categorizeSkill(skill) === category
    ).length
  }, 0)
  
  return categoryCount
}

function getCategoryTimeline(category) {
  const timelines = {
    'Programming Languages': 6,
    'Frontend Frameworks': 4,
    'Backend Frameworks': 5,
    'Cloud Platforms': 8,
    'DevOps': 10,
    'Databases': 3,
    'Leadership': 12,
    'Soft Skills': 2
  }
  
  return timelines[category] || 4
}

function getCategoryResources(category) {
  return getLearningResources('', category)
}

function getIndustryGrowth(industry) {
  const growthRates = {
    'Technology': 15,
    'Healthcare': 12,
    'Finance': 8,
    'Education': 6,
    'Manufacturing': 4,
    'Retail': 3
  }
  
  return growthRates[industry] || 5
}

function calculateOverallCompatibility(skillAnalysis) {
  const requiredWeight = 0.7
  const preferredWeight = 0.3
  
  const requiredScore = (skillAnalysis.requiredMatch / skillAnalysis.requiredTotal) * 100
  const preferredScore = (skillAnalysis.preferredMatch / skillAnalysis.preferredTotal) * 100
  
  return Math.round(requiredScore * requiredWeight + preferredScore * preferredWeight)
}
