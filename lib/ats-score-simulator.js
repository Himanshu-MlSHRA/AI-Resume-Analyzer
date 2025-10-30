// ATS Score Simulator - Comprehensive resume analysis for ATS compatibility
// Focuses on keyword matching, clean formatting, and readability

class ATSScoreSimulator {
  constructor() {
    // ATS-friendly keywords and terms
    this.keywords = {
      actionVerbs: [
        'achieved', 'accomplished', 'administered', 'analyzed', 'assessed', 'assisted',
        'built', 'collaborated', 'completed', 'coordinated', 'created', 'delivered',
        'developed', 'enhanced', 'executed', 'generated', 'implemented', 'improved',
        'increased', 'initiated', 'led', 'managed', 'optimized', 'organized',
        'performed', 'planned', 'produced', 'reduced', 'resolved', 'streamlined',
        'supervised', 'supported', 'transformed', 'utilized'
      ],
      technicalTerms: [
        'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'mongodb',
        'aws', 'azure', 'docker', 'kubernetes', 'git', 'agile', 'scrum',
        'machine learning', 'data analysis', 'project management', 'leadership',
        'communication', 'problem solving', 'teamwork', 'analytical',
        'bachelor', 'master', 'phd', 'certification', 'certified'
      ],
      industryKeywords: [
        'software development', 'web development', 'mobile development',
        'data science', 'artificial intelligence', 'cloud computing',
        'cybersecurity', 'devops', 'product management', 'marketing',
        'sales', 'finance', 'healthcare', 'education', 'consulting'
      ]
    }

    // ATS formatting requirements
    this.formattingRules = {
      maxLength: 2, // pages
      minFontSize: 10,
      maxFontSize: 12,
      preferredFonts: ['Arial', 'Calibri', 'Times New Roman', 'Helvetica'],
      avoidElements: ['tables', 'images', 'graphics', 'columns', 'text boxes'],
      requiredSections: ['contact', 'experience', 'education', 'skills']
    }

    // Readability metrics
    this.readabilityRules = {
      maxWordsPerSentence: 20,
      maxSyllablesPerWord: 3,
      minBulletPoints: 3,
      maxBulletPoints: 7
    }
  }

  // Main function to analyze resume and return ATS score
  analyzeResume(resumeData, options = {}) {
    const { jobDescription = '', targetJob = '' } = options
    const analysis = {
      totalScore: 0,
      categoryBreakdown: {},
      improvements: [],
      compatibility: 'unknown',
      summary: ''
    }

    // Analyze each category
    const keywordScore = this.analyzeKeywords(resumeData)
    const formattingScore = this.analyzeFormatting(resumeData)
    const readabilityScore = this.analyzeReadability(resumeData)
    const structureScore = this.analyzeStructure(resumeData)
    const contentScore = this.analyzeContent(resumeData)
    const jobMatchScore = this.analyzeJobMatch(resumeData, jobDescription, targetJob)

    // Calculate weighted total score
    analysis.categoryBreakdown = {
      keywords: keywordScore,
      formatting: formattingScore,
      readability: readabilityScore,
      structure: structureScore,
      content: contentScore,
      jobMatch: jobMatchScore
    }

    // More realistic weights commonly seen in ATS vendors
    analysis.totalScore = Math.round(
      (jobMatchScore.score * 0.40) +
      (keywordScore.score * 0.20) +
      (experienceYearsScore(resumeData) * 0.05) +
      (formattingScore.score * 0.10) +
      (readabilityScore.score * 0.10) +
      (structureScore.score * 0.10) +
      (contentScore.score * 0.05)
    )

    // Determine compatibility level
    analysis.compatibility = this.getCompatibilityLevel(analysis.totalScore)

    // Generate summary
    analysis.summary = this.generateSummary(analysis)

    // Compile all improvements
    analysis.improvements = [
      ...keywordScore.improvements,
      ...formattingScore.improvements,
      ...readabilityScore.improvements,
      ...structureScore.improvements,
      ...contentScore.improvements
    ].slice(0, 10) // Limit to top 10 improvements

    return analysis
  }

  // Compute rough experience alignment score helper is defined below (outside class)

  // Analyze keyword usage and optimization
  analyzeKeywords(resumeData) {
    const result = {
      score: 0,
      feedback: [],
      improvements: [],
      matchedKeywords: [],
      missingKeywords: []
    }

    // Extract all text from resume
    const allText = this.extractAllText(resumeData).toLowerCase()
    
    // Check for action verbs
    const actionVerbsFound = this.keywords.actionVerbs.filter(verb => 
      allText.includes(verb.toLowerCase())
    )
    result.matchedKeywords.push(...actionVerbsFound)

    // Check for technical terms
    const technicalTermsFound = this.keywords.technicalTerms.filter(term => 
      allText.includes(term.toLowerCase())
    )
    result.matchedKeywords.push(...technicalTermsFound)

    // Check for industry keywords
    const industryKeywordsFound = this.keywords.industryKeywords.filter(keyword => 
      allText.includes(keyword.toLowerCase())
    )
    result.matchedKeywords.push(...industryKeywordsFound)

    // Calculate keyword density score
    const totalKeywords = this.keywords.actionVerbs.length + 
                         this.keywords.technicalTerms.length + 
                         this.keywords.industryKeywords.length
    
    const keywordDensity = (result.matchedKeywords.length / totalKeywords) * 100
    result.score = Math.min(100, Math.round(keywordDensity * 2)) // Scale up for better scoring

    // Generate feedback
    if (actionVerbsFound.length >= 5) {
      result.feedback.push(`Excellent use of action verbs (${actionVerbsFound.length} found)`)
    } else if (actionVerbsFound.length >= 3) {
      result.feedback.push(`Good action verb usage (${actionVerbsFound.length} found)`)
    } else {
      result.feedback.push(`Limited action verbs (${actionVerbsFound.length} found)`)
      result.improvements.push('Add more action verbs like "achieved", "implemented", "managed"')
    }

    if (technicalTermsFound.length >= 8) {
      result.feedback.push(`Strong technical keyword presence (${technicalTermsFound.length} found)`)
    } else if (technicalTermsFound.length >= 5) {
      result.feedback.push(`Good technical keyword usage (${technicalTermsFound.length} found)`)
    } else {
      result.feedback.push(`Limited technical keywords (${technicalTermsFound.length} found)`)
      result.improvements.push('Include more industry-specific technical terms')
    }

    // Identify missing important keywords
    const importantKeywords = [
      'leadership', 'management', 'communication', 'problem solving',
      'teamwork', 'analytical', 'project management', 'results'
    ]
    
    const missingImportant = importantKeywords.filter(keyword => 
      !allText.includes(keyword.toLowerCase())
    )
    
    if (missingImportant.length > 0) {
      result.missingKeywords = missingImportant.slice(0, 5)
      result.improvements.push(`Consider adding these keywords: ${missingImportant.slice(0, 3).join(', ')}`)
    }

    return result
  }

  // Analyze job description/resume match using simple TF-IDF-like overlap and exact keyword matching
  analyzeJobMatch(resumeData, jobDescription = '', targetJob = '') {
    const result = {
      score: 0,
      feedback: [],
      improvements: [],
      matched: [],
      missing: []
    }

    const resumeText = this.extractAllText(resumeData).toLowerCase()
    const jobText = (jobDescription || '').toLowerCase()

    if (!jobText && !targetJob) {
      result.feedback.push('No job description provided; job match uses general keywords only')
      result.score = 50
      return result
    }

    // Tokenize
    const tokenize = (t) => t
      .replace(/[^a-z0-9+.# ]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)

    const resumeTokens = new Set(tokenize(resumeText))
    const jobTokensArr = tokenize(jobText)

    // Important buckets
    const hardSkillHints = ['react','node','java','python','sql','aws','azure','gcp','kubernetes','docker','typescript','graphql','spark','hadoop']
    const softSkillHints = ['leadership','communication','collaboration','analytical','problem','ownership']

    const jobTokens = new Set(jobTokensArr)
    const important = new Set(jobTokensArr.filter(t => hardSkillHints.includes(t) || softSkillHints.includes(t)))

    const matched = []
    important.forEach(tok => { if (resumeTokens.has(tok)) matched.push(tok) })

    // Coverage ratios
    const coverage = important.size ? (matched.length / important.size) : 0
    const overallOverlap = jobTokensArr.filter(t => resumeTokens.has(t)).length / Math.max(jobTokensArr.length, 1)

    // Score with heavier weight on hard skills coverage
    const coverageScore = Math.round(coverage * 100)
    const overlapScore = Math.round(overallOverlap * 100)
    result.score = Math.min(100, Math.round(coverageScore * 0.7 + overlapScore * 0.3))

    // Missing top terms to recommend
    const missing = []
    important.forEach(tok => { if (!resumeTokens.has(tok)) missing.push(tok) })
    result.missing = missing.slice(0, 10)
    result.matched = matched.slice(0, 20)

    if (matched.length > 0) {
      result.feedback.push(`Matched key job terms: ${matched.slice(0,5).join(', ')}`)
    }
    if (missing.length > 0) {
      result.improvements.push(`Add or demonstrate: ${missing.slice(0,5).join(', ')}`)
    }

    if (targetJob && result.score < 70) {
      result.improvements.push(`Tailor resume to the "${targetJob}" role with role-specific keywords`)
    }

    return result
  }

  // Analyze formatting and ATS compatibility
  analyzeFormatting(resumeData) {
    const result = {
      score: 0,
      feedback: [],
      improvements: []
    }

    let score = 0
    const issues = []

    // Check for required sections
    const hasContact = !!(resumeData.personal?.name && resumeData.personal?.email)
    const hasExperience = !!(resumeData.experience && resumeData.experience.length > 0)
    const hasEducation = !!(resumeData.education && resumeData.education.length > 0)
    const hasSkills = !!(resumeData.skills && resumeData.skills.length > 0)

    if (hasContact) {
      score += 25
      result.feedback.push('Contact information is complete')
    } else {
      issues.push('Missing or incomplete contact information')
    }

    if (hasExperience) {
      score += 25
      result.feedback.push('Work experience section present')
    } else {
      issues.push('Missing work experience section')
    }

    if (hasEducation) {
      score += 25
      result.feedback.push('Education section included')
    } else {
      issues.push('Missing education section')
    }

    if (hasSkills) {
      score += 25
      result.feedback.push('Skills section present')
    } else {
      issues.push('Missing skills section')
    }

    // Check for ATS-friendly formatting
    const allText = this.extractAllText(resumeData)
    
    // Check for excessive special characters (can confuse ATS)
    const specialCharCount = (allText.match(/[^\w\s]/g) || []).length
    const textLength = allText.length
    const specialCharRatio = specialCharCount / textLength

    if (specialCharRatio < 0.05) {
      score += 10
      result.feedback.push('Clean formatting with minimal special characters')
    } else {
      issues.push('Too many special characters may confuse ATS systems')
    }

    // Check for consistent date formatting
    const datePatterns = allText.match(/\b\d{4}\b/g) || []
    const uniqueDatePatterns = new Set(datePatterns)
    
    if (uniqueDatePatterns.size <= 2) {
      score += 10
      result.feedback.push('Consistent date formatting detected')
    } else {
      issues.push('Inconsistent date formatting detected')
    }

    // Check for bullet points (ATS-friendly)
    const bulletPoints = allText.match(/[•·▪▫‣⁃]/g) || []
    if (bulletPoints.length >= 5) {
      score += 10
      result.feedback.push('Good use of bullet points for readability')
    } else {
      issues.push('Consider using more bullet points for better ATS parsing')
    }

    result.score = Math.min(100, score)
    
    if (issues.length > 0) {
      result.improvements = issues
    }

    return result
  }

  // Analyze readability and clarity
  analyzeReadability(resumeData) {
    const result = {
      score: 0,
      feedback: [],
      improvements: []
    }

    let score = 0
    const allText = this.extractAllText(resumeData)
    const sentences = allText.split(/[.!?]+/).filter(s => s.trim().length > 0)
    const words = allText.split(/\s+/).filter(w => w.length > 0)

    // Analyze sentence length
    const avgWordsPerSentence = words.length / sentences.length
    if (avgWordsPerSentence <= 15) {
      score += 30
      result.feedback.push('Good sentence length for readability')
    } else if (avgWordsPerSentence <= 20) {
      score += 20
      result.feedback.push('Acceptable sentence length')
    } else {
      score += 10
      result.improvements.push('Use shorter, more concise sentences')
    }

    // Check for passive voice (less ATS-friendly)
    const passiveVoicePatterns = [
      /\bwas\s+\w+ed\b/g,
      /\bwere\s+\w+ed\b/g,
      /\bbeen\s+\w+ed\b/g,
      /\bbeing\s+\w+ed\b/g
    ]
    
    const passiveCount = passiveVoicePatterns.reduce((count, pattern) => {
      return count + (allText.match(pattern) || []).length
    }, 0)

    if (passiveCount === 0) {
      score += 25
      result.feedback.push('No passive voice detected - excellent for ATS')
    } else if (passiveCount <= 3) {
      score += 15
      result.feedback.push('Minimal passive voice usage')
    } else {
      score += 5
      result.improvements.push('Reduce passive voice - use active voice instead')
    }

    // Check for quantifiable achievements
    const numbers = allText.match(/\b\d+[%$]?\b/g) || []
    if (numbers.length >= 3) {
      score += 25
      result.feedback.push('Good use of quantifiable achievements')
    } else if (numbers.length >= 1) {
      score += 15
      result.feedback.push('Some quantifiable achievements present')
    } else {
      score += 5
      result.improvements.push('Add more numbers and percentages to quantify achievements')
    }

    // Check for buzzwords and clichés
    const buzzwords = [
      'hard worker', 'team player', 'detail-oriented', 'self-motivated',
      'go-getter', 'think outside the box', 'synergy', 'leverage'
    ]
    
    const buzzwordCount = buzzwords.filter(buzzword => 
      allText.toLowerCase().includes(buzzword)
    ).length

    if (buzzwordCount === 0) {
      score += 20
      result.feedback.push('No overused buzzwords detected')
    } else if (buzzwordCount <= 2) {
      score += 10
      result.feedback.push('Minimal use of buzzwords')
    } else {
      score += 0
      result.improvements.push('Replace generic buzzwords with specific achievements')
    }

    result.score = Math.min(100, score)
    return result
  }

  // Analyze resume structure and organization
  analyzeStructure(resumeData) {
    const result = {
      score: 0,
      feedback: [],
      improvements: []
    }

    let score = 0

    // Check section order (standard ATS-friendly order)
    const sections = this.getResumeSections(resumeData)
    const standardOrder = ['contact', 'summary', 'experience', 'education', 'skills']
    
    let orderScore = 0
    sections.forEach((section, index) => {
      if (standardOrder.includes(section) && index <= standardOrder.indexOf(section) + 1) {
        orderScore += 20
      }
    })
    
    score += Math.min(100, orderScore)
    if (orderScore >= 80) {
      result.feedback.push('Good section organization')
    } else {
      result.improvements.push('Follow standard resume order: Contact → Summary → Experience → Education → Skills')
    }

    // Check for consistent formatting within sections
    const experience = resumeData.experience || []
    if (experience.length > 0) {
      const hasConsistentFormatting = experience.every(exp => 
        exp.company && exp.position && exp.startDate
      )
      
      if (hasConsistentFormatting) {
        score += 30
        result.feedback.push('Consistent experience formatting')
      } else {
        result.improvements.push('Ensure all experience entries have company, position, and dates')
      }
    }

    // Check for appropriate length
    const allText = this.extractAllText(resumeData)
    const wordCount = allText.split(/\s+/).length
    
    if (wordCount >= 300 && wordCount <= 800) {
      score += 30
      result.feedback.push('Appropriate resume length')
    } else if (wordCount < 300) {
      score += 10
      result.improvements.push('Resume may be too short - add more details')
    } else {
      score += 15
      result.improvements.push('Resume may be too long - consider condensing')
    }

    // Check for white space usage
    const lineBreaks = (allText.match(/\n/g) || []).length
    const lineBreakRatio = lineBreaks / allText.length
    
    if (lineBreakRatio >= 0.02 && lineBreakRatio <= 0.05) {
      score += 20
      result.feedback.push('Good use of white space')
    } else {
      result.improvements.push('Improve white space usage for better readability')
    }

    result.score = Math.min(100, score)
    return result
  }

  // Analyze content quality and relevance
  analyzeContent(resumeData) {
    const result = {
      score: 0,
      feedback: [],
      improvements: []
    }

    let score = 0

    // Check for professional summary
    const summary = resumeData.personal?.summary || ''
    if (summary.length >= 50 && summary.length <= 200) {
      score += 25
      result.feedback.push('Good professional summary length')
    } else if (summary.length > 0) {
      score += 15
      if (summary.length < 50) {
        result.improvements.push('Expand your professional summary')
      } else {
        result.improvements.push('Consider shortening your professional summary')
      }
    } else {
      result.improvements.push('Add a professional summary section')
    }

    // Check experience quality
    const experience = resumeData.experience || []
    if (experience.length > 0) {
      const hasDescriptions = experience.some(exp => 
        exp.description && exp.description.length > 20
      )
      
      if (hasDescriptions) {
        score += 30
        result.feedback.push('Experience includes detailed descriptions')
      } else {
        result.improvements.push('Add detailed descriptions to your work experience')
      }

      // Check for achievements vs responsibilities
      const allExperienceText = experience.map(exp => exp.description || '').join(' ')
      const achievementWords = ['achieved', 'increased', 'improved', 'reduced', 'saved', 'generated']
      const hasAchievements = achievementWords.some(word => 
        allExperienceText.toLowerCase().includes(word)
      )
      
      if (hasAchievements) {
        score += 25
        result.feedback.push('Experience highlights achievements')
      } else {
        result.improvements.push('Focus on achievements rather than just responsibilities')
      }
    } else {
      result.improvements.push('Add work experience section')
    }

    // Check skills section
    const skills = resumeData.skills || []
    if (skills.length >= 5 && skills.length <= 20) {
      score += 20
      result.feedback.push('Appropriate number of skills listed')
    } else if (skills.length > 0) {
      score += 10
      if (skills.length < 5) {
        result.improvements.push('Add more relevant skills')
      } else {
        result.improvements.push('Consider reducing skills to most relevant ones')
      }
    } else {
      result.improvements.push('Add a skills section')
    }

    result.score = Math.min(100, score)
    return result
  }

  // Helper function to extract all text from resume data
  extractAllText(resumeData) {
    let text = ''
    
    // Personal information
    if (resumeData.personal) {
      Object.values(resumeData.personal).forEach(value => {
        if (typeof value === 'string') text += value + ' '
      })
    }
    
    // Experience
    if (resumeData.experience) {
      resumeData.experience.forEach(exp => {
        Object.values(exp).forEach(value => {
          if (typeof value === 'string') text += value + ' '
        })
      })
    }
    
    // Education
    if (resumeData.education) {
      resumeData.education.forEach(edu => {
        Object.values(edu).forEach(value => {
          if (typeof value === 'string') text += value + ' '
        })
      })
    }
    
    // Skills
    if (resumeData.skills) {
      text += resumeData.skills.join(' ') + ' '
    }
    
    return text.trim()
  }

  // Helper function to get resume sections in order
  getResumeSections(resumeData) {
    const sections = []
    
    if (resumeData.personal?.name) sections.push('contact')
    if (resumeData.personal?.summary) sections.push('summary')
    if (resumeData.experience?.length > 0) sections.push('experience')
    if (resumeData.education?.length > 0) sections.push('education')
    if (resumeData.skills?.length > 0) sections.push('skills')
    
    return sections
  }

  // Determine compatibility level based on score
  getCompatibilityLevel(score) {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Very Good'
    if (score >= 70) return 'Good'
    if (score >= 60) return 'Fair'
    if (score >= 50) return 'Poor'
    return 'Very Poor'
  }

  // Generate summary based on analysis
  generateSummary(analysis) {
    const { totalScore, compatibility, categoryBreakdown } = analysis
    
    let summary = `Your resume has an ATS compatibility score of ${totalScore}/100 (${compatibility}). `
    
    // Identify strongest and weakest areas
    const categories = Object.entries(categoryBreakdown)
    const sortedCategories = categories.sort((a, b) => b[1].score - a[1].score)
    
    const strongest = sortedCategories[0]
    const weakest = sortedCategories[sortedCategories.length - 1]
    
    summary += `Your strongest area is ${strongest[0]} (${strongest[1].score}/100), while ${weakest[0]} (${weakest[1].score}/100) needs the most improvement. `
    
    if (totalScore >= 80) {
      summary += 'Your resume should pass most ATS systems with minimal issues.'
    } else if (totalScore >= 60) {
      summary += 'Your resume has good ATS compatibility but could benefit from some improvements.'
    } else {
      summary += 'Your resume needs significant improvements to pass ATS screening effectively.'
    }
    
    return summary
  }
}

// Export the class and a convenience function
export { ATSScoreSimulator }

export function analyzeATSCompatibility(resumeData, options = {}) {
  const simulator = new ATSScoreSimulator()
  return simulator.analyzeResume(resumeData, options)
}

export default ATSScoreSimulator

// Helper outside class to avoid changing instance
function experienceYearsScore(resumeData) {
  const experience = resumeData.experience || []
  if (experience.length === 0) return 0
  let monthsTotal = 0
  experience.forEach(exp => {
    if (!exp.startDate) return
    const start = new Date(exp.startDate)
    const end = exp.current || !exp.endDate ? new Date() : new Date(exp.endDate)
    if (isNaN(start) || isNaN(end)) return
    monthsTotal += (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  })
  const years = monthsTotal / 12
  if (years >= 7) return 100
  if (years >= 5) return 85
  if (years >= 3) return 70
  if (years >= 1) return 55
  return 40
}
