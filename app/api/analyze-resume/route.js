import { NextResponse } from "next/server"
import { 
  JOB_SKILLS_DATABASE, 
  INDUSTRY_INSIGHTS, 
  ATS_KEYWORDS, 
  CAREER_PATHS,
  getJobSkills,
  findMatchingJobs,
  getIndustryInsights,
  getCareerPath
} from "@/lib/job-skills-database"

// -----------------------------
// Human-like personalized resume analysis
// -----------------------------
function generatePersonalizedAnalysis(resumeData) {
  // Get user's name for personalization
  const userName = resumeData.personal?.name || "there"
  const firstName = userName.split(' ')[0] || "there"
  
  // Analyze what user actually has
  const hasName = resumeData.personal?.name && resumeData.personal.name.trim().length > 0
  const hasEmail = resumeData.personal?.email && resumeData.personal.email.includes('@')
  const hasPhone = resumeData.personal?.phone && resumeData.personal.phone.length > 5
  const hasLocation = resumeData.personal?.location && resumeData.personal.location.length > 0
  const hasSummary = resumeData.personal?.summary && resumeData.personal.summary.length > 50
  const hasExperience = resumeData.experience && resumeData.experience.length > 0
  const hasEducation = resumeData.education && resumeData.education.length > 0
  const hasSkills = resumeData.skills && resumeData.skills.length > 3
  
  // Calculate realistic score
  let totalSections = 8 // name, email, phone, location, summary, experience, education, skills
  let completedSections = 0
  if (hasName) completedSections++
  if (hasEmail) completedSections++
  if (hasPhone) completedSections++
  if (hasLocation) completedSections++
  if (hasSummary) completedSections++
  if (hasExperience) completedSections++
  if (hasEducation) completedSections++
  if (hasSkills) completedSections++
  
  const baseScore = Math.floor((completedSections / totalSections) * 100)
  
  // If resume is mostly empty, score should be very low
  if (completedSections < 2) {
    return generateEmptyResumeResponse(firstName)
  }

  // Enhanced analysis with job-specific insights
  const skills = resumeData.skills || []
  const jobMatches = findMatchingJobs(skills)
  const industryAnalysis = analyzeIndustryAlignment(resumeData)
  const atsOptimization = analyzeATSOptimization(resumeData)
  const careerInsights = generateCareerInsights(resumeData, jobMatches)

  return {
    overallScore: baseScore,
    sections: {
      grammar: generateGrammarFeedback(firstName, hasExperience, hasSummary),
      content: generateContentFeedback(firstName, hasSummary, hasExperience, hasEducation),
      formatting: generateFormattingFeedback(firstName, hasName, hasEmail, hasPhone),
      keywords: generateKeywordsFeedback(firstName, hasSkills, hasExperience),
      impact: generateImpactFeedback(firstName, hasExperience, resumeData.experience),
      skills: generateSkillsAnalysis(firstName, skills, jobMatches),
      ats: atsOptimization,
      industry: industryAnalysis
    },
    improvements: generatePersonalizedImprovements(firstName, resumeData),
    jobMatches: jobMatches.slice(0, 5), // Top 5 job matches
    careerInsights: careerInsights,
    skillGaps: analyzeSkillGaps(skills, jobMatches),
    marketInsights: generateMarketInsights(jobMatches)
  }
}

// -----------------------------
// Empty resume response
// -----------------------------
function generateEmptyResumeResponse(firstName) {
  const greetings = [
    `Hey ${firstName}! I can see you're just getting started with your resume.`,
    `Hi ${firstName}! Looks like we have a blank canvas here.`,
    `Hello ${firstName}! Your resume is pretty empty right now.`
  ]
  
  const encouragements = [
    "No worries though - everyone starts somewhere!",
    "That's totally fine - let's build something awesome together!",
    "Don't worry, we'll get this sorted out step by step!"
  ]
  
  const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)]
  const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)]
  
  return {
    overallScore: 5,
    sections: {
      grammar: {
        score: 0,
        feedback: [
          `${randomGreeting} ${randomEncouragement}`,
          "I can't check grammar when there's no content yet."
        ],
        suggestions: [
          "Start by adding your basic information - name, email, phone number",
          "Then write a short summary about yourself"
        ]
      },
      content: {
        score: 0,
        feedback: [
          "Your resume needs some content before I can help you improve it.",
          "Think of this as your professional story - what do you want employers to know about you?"
        ],
        suggestions: [
          "Add a professional summary (2-3 sentences about who you are)",
          "Include your work experience, even if it's part-time or volunteer work",
          "Don't forget your education and any relevant skills"
        ]
      },
      formatting: {
        score: 0,
        feedback: [
          "Can't comment on formatting when there's nothing to format yet!",
          "But don't worry - the template will handle most of the formatting for you."
        ],
        suggestions: [
          "Focus on content first, formatting will come naturally",
          "Make sure to fill in all your contact information completely"
        ]
      },
      keywords: {
        score: 0,
        feedback: [
          "Keywords come after content - let's get some information in there first!",
          "Once you add your experience, I can suggest relevant keywords for your field."
        ],
        suggestions: [
          "Think about what job you want and what skills are needed for it",
          "We'll work on keywords once you have some content"
        ]
      },
      impact: {
        score: 0,
        feedback: [
          "No content means no impact yet - but that's about to change!",
          "Your achievements and results will make your resume shine."
        ],
        suggestions: [
          "Think about times you solved problems or helped someone",
          "Any achievements, big or small, belong on your resume"
        ]
      }
    },
    improvements: [
      `${firstName}, let's start with the basics - add your name and contact information`,
      "Write a brief summary about yourself (What do you do? What are you good at?)",
      "Add your work experience - include internships, part-time jobs, volunteer work",
      "Include your education (school, degree, graduation year)",
      "List your skills - both technical and soft skills",
      "Come back for analysis once you have some content!"
    ]
  }
}

// -----------------------------
// Generate human-like feedback for each section
// -----------------------------
function generateGrammarFeedback(firstName, hasExperience, hasSummary) {
  const responses = []
  const suggestions = []
  
  if (!hasExperience && !hasSummary) {
    responses.push(`${firstName}, I can't spot grammar issues without content to review.`)
    suggestions.push("Once you add your experience and summary, I'll help you polish the writing")
  } else {
    const grammarTips = [
      `${firstName}, here's what I noticed about your writing:`,
      "Your grammar looks decent, but let me give you some tips:",
      "I see some areas where we can tighten up your writing:"
    ]
    responses.push(grammarTips[Math.floor(Math.random() * grammarTips.length)])
    responses.push("Always use past tense for previous jobs and present tense for current roles.")
    
    suggestions.push("Read your resume out loud - if it sounds awkward, rewrite it")
    suggestions.push("Use Grammarly or ask a friend to proofread")
    suggestions.push("Keep sentences clear and concise")
  }
  
  return {
    score: hasExperience && hasSummary ? 75 : 25,
    feedback: responses,
    suggestions: suggestions
  }
}

function generateContentFeedback(firstName, hasSummary, hasExperience, hasEducation) {
  const responses = []
  const suggestions = []
  
  if (!hasSummary) {
    responses.push(`${firstName}, you're missing a professional summary - that's the first thing recruiters read!`)
    suggestions.push("Add a 2-3 sentence summary at the top explaining who you are professionally")
  } else {
    responses.push(`Great job adding a summary, ${firstName}! That's a strong start.`)
    suggestions.push("Make your summary even stronger by mentioning your biggest achievement")
  }
  
  if (!hasExperience) {
    responses.push("You need to add work experience - even internships or part-time jobs count!")
    suggestions.push("Include any job, internship, volunteer work, or significant projects")
  } else {
    responses.push("I see you have experience listed - that's excellent!")
    suggestions.push("Make sure each job description shows what you accomplished, not just what you did")
  }
  
  const score = (hasSummary ? 40 : 0) + (hasExperience ? 40 : 0) + (hasEducation ? 20 : 0)
  
  return {
    score: score,
    feedback: responses,
    suggestions: suggestions
  }
}

function generateFormattingFeedback(firstName, hasName, hasEmail, hasPhone) {
  const responses = []
  const suggestions = []
  
  if (!hasName || !hasEmail || !hasPhone) {
    responses.push(`${firstName}, your contact information is incomplete - recruiters need to reach you!`)
    suggestions.push("Add your full name, email, and phone number at the top")
  } else {
    responses.push("Your contact info looks good - recruiters can reach you easily.")
    suggestions.push("Consider adding your LinkedIn profile if you have one")
  }
  
  responses.push("The template handles most formatting, but consistency is key.")
  suggestions.push("Use the same date format everywhere (like 'Jan 2023 - Present')")
  suggestions.push("Keep your font and spacing consistent throughout")
  
  const score = (hasName ? 30 : 0) + (hasEmail ? 35 : 0) + (hasPhone ? 35 : 0)
  
  return {
    score: score,
    feedback: responses,
    suggestions: suggestions
  }
}

function generateKeywordsFeedback(firstName, hasSkills, hasExperience) {
  const responses = []
  const suggestions = []
  
  if (!hasSkills) {
    responses.push(`${firstName}, you need a skills section! This is where you show what you can do.`)
    suggestions.push("List both technical skills (software, tools) and soft skills (communication, leadership)")
  } else {
    responses.push("Good job adding skills! These help your resume get past automated filters.")
    suggestions.push("Research job postings in your field and add any missing relevant skills")
  }
  
  if (!hasExperience) {
    responses.push("Once you add experience, make sure to use industry keywords in your job descriptions.")
  } else {
    responses.push("Make sure your job descriptions include keywords that employers search for.")
  }
  
  suggestions.push("Look up job postings for roles you want and note common requirements")
  suggestions.push("Include specific software, tools, and technologies you know")
  
  const score = hasSkills ? 65 : 20
  
  return {
    score: score,
    feedback: responses,
    suggestions: suggestions
  }
}

function generateImpactFeedback(firstName, hasExperience, experienceData) {
  const responses = []
  const suggestions = []
  
  if (!hasExperience) {
    responses.push(`${firstName}, without work experience, I can't assess your impact yet.`)
    suggestions.push("When you add experience, focus on what you accomplished, not just what you did")
    suggestions.push("Think about any problems you solved or improvements you made")
  } else {
    // Check if experience has numbers/metrics
    const hasMetrics = experienceData && experienceData.some(exp => 
      exp.description && /\d+/.test(exp.description)
    )
    
    if (hasMetrics) {
      responses.push("I love that you included some numbers! That shows real impact.")
      suggestions.push("Try to add even more specific metrics where possible")
    } else {
      responses.push("Your job descriptions need more impact - show what you achieved, not just what you did.")
      suggestions.push("Add numbers: 'Managed team of 5' instead of 'Managed team'")
      suggestions.push("Include percentages, dollar amounts, time saved, or other metrics")
    }
  }
  
  const score = hasExperience ? (experienceData && experienceData.some(exp => 
    exp.description && /\d+/.test(exp.description)
  ) ? 80 : 45) : 10
  
  return {
    score: score,
    feedback: responses,
    suggestions: suggestions
  }
}

// -----------------------------
// Generate personalized improvements
// -----------------------------
function generatePersonalizedImprovements(firstName, resumeData) {
  const improvements = []
  
  // Personalized based on what's missing
  if (!resumeData.personal?.name) {
    improvements.push(`${firstName}, start by adding your full name at the top`)
  }
  
  if (!resumeData.personal?.summary) {
    improvements.push("Write a compelling professional summary (this is super important!)")
  }
  
  if (!resumeData.experience || resumeData.experience.length === 0) {
    improvements.push("Add your work experience - even part-time jobs and internships count")
  }
  
  if (!resumeData.education || resumeData.education.length === 0) {
    improvements.push("Include your education background")
  }
  
  if (!resumeData.skills || resumeData.skills.length < 3) {
    improvements.push("Build out your skills section with both technical and soft skills")
  }
  
  // Always include some general advice, but make it personal
  const generalAdvice = [
    `${firstName}, remember to tailor your resume for each job application`,
    "Proofread everything carefully - typos are resume killers",
    "Use action words like 'achieved', 'improved', 'managed' to start bullet points",
    "Keep it to 1-2 pages maximum",
    "Focus on your most relevant experience for the jobs you want"
  ]
  
  improvements.push(...generalAdvice.slice(0, 3))
  
  return improvements.slice(0, 8)
}

// -----------------------------
// Generate additional suggestions (for "More Suggestions" feature)
// -----------------------------
function generateMoreSuggestions(firstName, resumeData) {
  const extraSuggestions = [
    {
      category: "Content Enhancement",
      suggestions: [
        `${firstName}, consider adding a 'Projects' section if you have relevant work to show`,
        "Include volunteer experience - it shows character and skills",
        "Add any relevant certifications or training programs you've completed",
        "Mention languages you speak if relevant to your field"
      ]
    },
    {
      category: "Formatting Tips",
      suggestions: [
        "Use bullet points instead of paragraphs for easier reading",
        "Bold your job titles and company names to make them stand out",
        "Leave plenty of white space - cramped resumes are hard to read",
        "Consider using a subtle color accent for section headers"
      ]
    },
    {
      category: "Keyword Optimization",
      suggestions: [
        "Mirror the language used in job postings you're interested in",
        "Include industry buzzwords that are relevant to your experience",
        "Add acronyms and their full forms (e.g., 'Search Engine Optimization (SEO)')",
        "Use both technical terms and simple language to cover all bases"
      ]
    },
    {
      category: "Achievement Focus",
      suggestions: [
        `${firstName}, think about times you went above and beyond in your roles`,
        "Quantify everything you can - team size, budgets, timeframes, results",
        "Include any awards, recognition, or positive feedback you received",
        "Show progression - how you grew or took on more responsibility"
      ]
    },
    {
      category: "Industry-Specific Tips",
      suggestions: [
        "Research what's most important in your target industry",
        "Look at LinkedIn profiles of people in roles you want",
        "Join industry groups online to learn current terminology",
        "Consider what skills will be relevant in the next 2-3 years"
      ]
    }
  ]
  
  return extraSuggestions
}

// -----------------------------
// Enhanced Analysis Functions
// -----------------------------

function generateSkillsAnalysis(firstName, skills, jobMatches) {
  const responses = []
  const suggestions = []
  
  if (skills.length === 0) {
    responses.push(`${firstName}, you need to add skills to your resume! This is crucial for getting past automated screening.`)
    suggestions.push("Add both technical skills (programming languages, software) and soft skills (communication, leadership)")
    return { score: 0, feedback: responses, suggestions: suggestions }
  }

  if (jobMatches.length === 0) {
    responses.push(`${firstName}, your current skills don't match common job requirements. Let's fix that!`)
    suggestions.push("Research job postings in your target field and add relevant skills")
    suggestions.push("Consider taking online courses to develop in-demand skills")
    return { score: 30, feedback: responses, suggestions: suggestions }
  }

  const topMatch = jobMatches[0]
  responses.push(`Great news, ${firstName}! Your skills align well with ${topMatch.jobTitle} roles (${Math.round(topMatch.matchScore)}% match).`)
  
  if (topMatch.missingSkills.length > 0) {
    responses.push(`To improve your match, consider adding: ${topMatch.missingSkills.slice(0, 3).join(', ')}`)
    suggestions.push("Focus on developing the missing skills for your target role")
  }
  
  suggestions.push("Keep your skills section updated with current technologies")
  suggestions.push("Use specific skill names that appear in job postings")
  
  const score = Math.min(90, 50 + (topMatch.matchScore * 0.4))
  
  return {
    score: Math.round(score),
    feedback: responses,
    suggestions: suggestions,
    topJobMatch: topMatch
  }
}

function analyzeATSOptimization(resumeData) {
  const responses = []
  const suggestions = []
  let score = 50
  
  // Check for action verbs
  const experienceText = resumeData.experience?.map(exp => exp.description || '').join(' ') || ''
  const hasActionVerbs = ATS_KEYWORDS.actionVerbs.some(verb => 
    experienceText.toLowerCase().includes(verb.toLowerCase())
  )
  
  if (hasActionVerbs) {
    responses.push("Good use of action verbs! This helps your resume stand out.")
    score += 20
  } else {
    responses.push("Add more action verbs to make your experience more impactful.")
    suggestions.push("Start bullet points with verbs like 'Achieved', 'Implemented', 'Managed'")
  }
  
  // Check for quantifiers
  const hasQuantifiers = /\d+%|\$\d+|\d+\+/.test(experienceText)
  if (hasQuantifiers) {
    responses.push("Excellent! You're using numbers to show impact.")
    score += 20
  } else {
    responses.push("Add specific numbers and percentages to quantify your achievements.")
    suggestions.push("Include metrics like 'Increased sales by 25%' or 'Managed team of 8'")
  }
  
  // Check for keywords
  const allText = Object.values(resumeData).join(' ').toLowerCase()
  const keywordCount = ATS_KEYWORDS.technicalTerms.filter(keyword => 
    allText.includes(keyword.toLowerCase())
  ).length
  
  if (keywordCount >= 3) {
    responses.push("Good keyword optimization for ATS systems.")
    score += 10
  } else {
    responses.push("Add more industry-specific keywords to improve ATS compatibility.")
    suggestions.push("Research job postings and include relevant technical terms")
  }
  
  return {
    score: Math.min(100, score),
    feedback: responses,
    suggestions: suggestions
  }
}

function analyzeIndustryAlignment(resumeData) {
  const responses = []
  const suggestions = []
  
  // Analyze experience for industry patterns
  const experience = resumeData.experience || []
  const industries = new Set()
  
  experience.forEach(exp => {
    if (exp.company) {
      // Simple industry detection based on company name/description
      const companyLower = exp.company.toLowerCase()
      if (companyLower.includes('tech') || companyLower.includes('software')) {
        industries.add('Technology')
      } else if (companyLower.includes('bank') || companyLower.includes('finance')) {
        industries.add('Finance')
      } else if (companyLower.includes('hospital') || companyLower.includes('health')) {
        industries.add('Healthcare')
      }
    }
  })
  
  if (industries.size === 0) {
    responses.push("Consider highlighting your industry experience more clearly.")
    suggestions.push("Add industry-specific keywords and context to your experience")
    return { score: 40, feedback: responses, suggestions: suggestions }
  }
  
  const primaryIndustry = Array.from(industries)[0]
  const insights = getIndustryInsights(primaryIndustry)
  
  if (insights) {
    responses.push(`Your experience aligns well with the ${primaryIndustry} industry.`)
    responses.push(`Current trends: ${insights.trends.slice(0, 2).join(', ')}`)
    
    suggestions.push(`Consider highlighting these in-demand skills: ${insights.inDemandSkills.slice(0, 3).join(', ')}`)
    suggestions.push(`Salary growth in ${primaryIndustry}: ${insights.salaryGrowth}`)
  }
  
  return {
    score: 75,
    feedback: responses,
    suggestions: suggestions,
    industry: primaryIndustry,
    insights: insights
  }
}

function generateCareerInsights(resumeData, jobMatches) {
  const insights = []
  
  if (jobMatches.length > 0) {
    const topMatch = jobMatches[0]
    const careerPath = getCareerPath(topMatch.jobKey)
    
    if (careerPath) {
      insights.push({
        type: "career_progression",
        title: "Career Progression Path",
        content: `Based on your skills, here's your potential career path: ${careerPath.progression.join(' → ')}`,
        suggestions: careerPath.alternativePaths.slice(0, 2)
      })
    }
    
    insights.push({
      type: "skill_development",
      title: "Skill Development Priority",
      content: `Focus on developing: ${topMatch.missingSkills.slice(0, 3).join(', ')}`,
      suggestions: ["Take online courses", "Work on side projects", "Get certifications"]
    })
  }
  
  // Experience level analysis
  const experienceYears = calculateExperienceYears(resumeData.experience)
  if (experienceYears < 2) {
    insights.push({
      type: "experience_level",
      title: "Early Career Advice",
      content: "Focus on building foundational skills and gaining diverse experience",
      suggestions: ["Take on challenging projects", "Seek mentorship", "Build a strong portfolio"]
    })
  } else if (experienceYears < 5) {
    insights.push({
      type: "experience_level",
      title: "Mid-Career Growth",
      content: "Time to specialize and take on leadership responsibilities",
      suggestions: ["Develop expertise in specific areas", "Lead projects", "Mentor junior colleagues"]
    })
  }
  
  return insights
}

function analyzeSkillGaps(skills, jobMatches) {
  if (jobMatches.length === 0) return []
  
  const topMatch = jobMatches[0]
  const jobData = getJobSkills(topMatch.jobKey)
  
  if (!jobData) return []
  
  const missingSkills = jobData.requiredSkills.filter(required => 
    !skills.some(skill => 
      required.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(required.toLowerCase())
    )
  )
  
  return missingSkills.map(skill => ({
    skill: skill,
    importance: "High",
    category: "Required",
    suggestion: `Consider learning ${skill} to improve your job match score`
  }))
}

function generateMarketInsights(jobMatches) {
  if (jobMatches.length === 0) return []
  
  const insights = []
  
  jobMatches.slice(0, 3).forEach(match => {
    const jobData = getJobSkills(match.jobKey)
    if (jobData) {
      insights.push({
        jobTitle: jobData.title,
        matchScore: Math.round(match.matchScore),
        salaryRange: `$${jobData.salaryRange.min.toLocaleString()} - $${jobData.salaryRange.max.toLocaleString()}`,
        industries: jobData.industries.join(', '),
        inDemandSkills: jobData.preferredSkills.slice(0, 3)
      })
    }
  })
  
  return insights
}

function calculateExperienceYears(experience) {
  if (!experience || experience.length === 0) return 0
  
  let totalMonths = 0
  experience.forEach(exp => {
    if (exp.startDate && exp.endDate) {
      const start = new Date(exp.startDate)
      const end = exp.endDate === 'Present' ? new Date() : new Date(exp.endDate)
      const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
      totalMonths += months
    }
  })
  
  return Math.round(totalMonths / 12)
}

// -----------------------------
// Main analysis function
// -----------------------------
async function analyzeResumePersonalized(resumeData) {
  if (!resumeData || Object.keys(resumeData).length === 0) {
    return generateEmptyResumeResponse("there")
  }
  
  return generatePersonalizedAnalysis(resumeData)
}

// -----------------------------
// API route
// -----------------------------
export async function POST(request) {
  try {
    const { resumeData, requestType = "analyze", targetJob = null } = await request.json()
    
    if (!resumeData) {
      return NextResponse.json({ 
        error: "Resume data is required",
        analysis: generateEmptyResumeResponse("there")
      }, { status: 400 })
    }

    // Handle different request types
    if (requestType === "more-suggestions") {
      const firstName = resumeData.personal?.name?.split(' ')[0] || "there"
      const moreSuggestions = generateMoreSuggestions(firstName, resumeData)
      
      return NextResponse.json({ 
        moreSuggestions,
        message: "Additional suggestions generated"
      })
    }

    if (requestType === "job-match") {
      const skills = resumeData.skills || []
      const jobMatches = findMatchingJobs(skills)
      const skillGaps = analyzeSkillGaps(skills, jobMatches)
      
      return NextResponse.json({
        jobMatches: jobMatches.slice(0, 10),
        skillGaps,
        message: "Job matching analysis completed"
      })
    }

    if (requestType === "career-insights") {
      const skills = resumeData.skills || []
      const jobMatches = findMatchingJobs(skills)
      const careerInsights = generateCareerInsights(resumeData, jobMatches)
      const marketInsights = generateMarketInsights(jobMatches)
      
      return NextResponse.json({
        careerInsights,
        marketInsights,
        message: "Career insights generated"
      })
    }

    if (requestType === "ats-optimization") {
      const atsOptimization = analyzeATSOptimization(resumeData)
      
      return NextResponse.json({
        atsOptimization,
        message: "ATS optimization analysis completed"
      })
    }

    // Regular comprehensive analysis
    const analysis = await analyzeResumePersonalized(resumeData)

    return NextResponse.json({ 
      analysis,
      message: "Comprehensive resume analysis completed"
    })
  } catch (error) {
    console.error("Resume analysis error:", error)
    
    return NextResponse.json(
      { 
        error: error.message || "Failed to analyze resume",
        analysis: generateEmptyResumeResponse("there")
      },
      { status: 500 }
    )
  }
} 