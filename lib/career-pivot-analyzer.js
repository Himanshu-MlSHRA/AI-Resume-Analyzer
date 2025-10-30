// Career Path Pivot Analyzer - Helps users transition between career fields
// Analyzes current skills and maps them to desired roles with transferable insights

class CareerPivotAnalyzer {
  constructor() {
    // Career transition mapping database
    this.careerTransitions = {
      'teacher-to-ux-designer': {
        from: 'Teacher',
        to: 'UX Designer',
        transferableSkills: {
          'communication': 'User research and stakeholder communication',
          'lesson planning': 'Designing user-centric experiences',
          'student assessment': 'User testing and feedback analysis',
          'curriculum development': 'Information architecture and content strategy',
          'classroom management': 'Project management and team collaboration',
          'presentation skills': 'Design presentations and client meetings',
          'problem solving': 'User problem identification and solution design',
          'patience': 'User empathy and iterative design process'
        },
        skillGaps: [
          'Figma/Sketch/Adobe XD',
          'User research methods',
          'Wireframing and prototyping',
          'Design systems',
          'Usability testing',
          'Information architecture',
          'User personas',
          'Journey mapping'
        ],
        keywordTranslations: {
          'lesson plans': 'user-centric learning experiences',
          'student feedback': 'user feedback and insights',
          'curriculum design': 'information architecture',
          'classroom activities': 'user engagement strategies',
          'educational materials': 'design deliverables',
          'student assessment': 'usability testing',
          'learning objectives': 'user goals and requirements',
          'teaching methods': 'design methodologies'
        },
        portfolioSuggestions: [
          'Redesign a learning platform based on student needs',
          'Create user personas for different learner types',
          'Design a mobile app for educational content',
          'Conduct user research on online learning experiences'
        ]
      },
      'marketing-to-data-scientist': {
        from: 'Marketing',
        to: 'Data Scientist',
        transferableSkills: {
          'analytics': 'Data analysis and statistical modeling',
          'campaign performance': 'A/B testing and experimental design',
          'customer insights': 'Customer segmentation and behavioral analysis',
          'ROI measurement': 'Business impact quantification',
          'market research': 'Data collection and survey design',
          'reporting': 'Data visualization and storytelling',
          'strategy': 'Predictive modeling and forecasting',
          'communication': 'Technical communication and stakeholder management'
        },
        skillGaps: [
          'Python/R programming',
          'SQL and databases',
          'Machine learning algorithms',
          'Statistical analysis',
          'Data visualization tools',
          'Jupyter notebooks',
          'Pandas/NumPy',
          'Scikit-learn'
        ],
        keywordTranslations: {
          'campaign analysis': 'predictive modeling',
          'customer segmentation': 'clustering analysis',
          'conversion rates': 'statistical significance testing',
          'marketing metrics': 'key performance indicators (KPIs)',
          'audience insights': 'data-driven insights',
          'performance tracking': 'data monitoring and validation',
          'market trends': 'time series analysis',
          'ROI optimization': 'algorithmic optimization'
        },
        portfolioSuggestions: [
          'Analyze customer behavior patterns from marketing data',
          'Build a churn prediction model',
          'Create data visualizations for campaign performance',
          'Develop a recommendation system for products'
        ]
      },
      'sales-to-product-manager': {
        from: 'Sales',
        to: 'Product Manager',
        transferableSkills: {
          'customer relationships': 'Stakeholder management and user research',
          'needs analysis': 'Requirements gathering and user stories',
          'objection handling': 'Risk assessment and mitigation',
          'pipeline management': 'Roadmap planning and prioritization',
          'presentation skills': 'Product demos and stakeholder communication',
          'negotiation': 'Cross-functional team alignment',
          'market knowledge': 'Market research and competitive analysis',
          'goal achievement': 'OKR setting and performance tracking'
        },
        skillGaps: [
          'Product strategy',
          'Agile methodologies',
          'User research',
          'Data analysis',
          'Technical understanding',
          'Roadmap planning',
          'Stakeholder management',
          'A/B testing'
        ],
        keywordTranslations: {
          'client meetings': 'stakeholder interviews',
          'sales pipeline': 'product roadmap',
          'customer objections': 'user pain points',
          'deal closure': 'feature delivery',
          'prospect research': 'user research',
          'sales targets': 'product metrics',
          'customer success': 'user satisfaction',
          'market positioning': 'competitive analysis'
        },
        portfolioSuggestions: [
          'Create a product roadmap for a new feature',
          'Conduct user interviews and analyze feedback',
          'Design a product strategy based on market research',
          'Develop a go-to-market plan for a new product'
        ]
      },
      'accountant-to-software-developer': {
        from: 'Accountant',
        to: 'Software Developer',
        transferableSkills: {
          'attention to detail': 'Code quality and debugging',
          'logical thinking': 'Algorithm design and problem solving',
          'data analysis': 'Data processing and database management',
          'compliance knowledge': 'Security and best practices',
          'process optimization': 'System efficiency and automation',
          'documentation': 'Code documentation and technical writing',
          'accuracy': 'Testing and quality assurance',
          'regulatory knowledge': 'Industry standards and protocols'
        },
        skillGaps: [
          'Programming languages (Python, JavaScript, Java)',
          'Version control (Git)',
          'Software development lifecycle',
          'Testing frameworks',
          'Database design',
          'API development',
          'Cloud platforms',
          'Agile methodologies'
        ],
        keywordTranslations: {
          'financial reporting': 'data visualization and reporting systems',
          'audit processes': 'code review and quality assurance',
          'compliance checks': 'automated testing and validation',
          'budget analysis': 'performance optimization',
          'process automation': 'workflow automation',
          'data reconciliation': 'data integration and ETL',
          'regulatory reporting': 'compliance monitoring systems',
          'financial modeling': 'algorithmic trading or fintech applications'
        },
        portfolioSuggestions: [
          'Build a personal finance tracking application',
          'Create an automated tax calculation tool',
          'Develop a financial reporting dashboard',
          'Design a budget management system'
        ]
      }
    }

    // Generic skill mapping for any career transition
    this.genericTransferableSkills = {
      'communication': 'Essential for stakeholder management and team collaboration',
      'problem solving': 'Core skill for analytical thinking and solution design',
      'project management': 'Valuable for planning, execution, and delivery',
      'leadership': 'Important for team management and decision making',
      'analytics': 'Critical for data-driven decision making',
      'customer service': 'Valuable for user experience and relationship management',
      'presentation': 'Essential for stakeholder communication and demos',
      'research': 'Important for market analysis and user insights',
      'writing': 'Valuable for documentation and communication',
      'organization': 'Critical for planning and execution'
    }
  }

  // Main function to analyze career pivot
  analyzeCareerPivot(currentRole, targetRole, resumeData) {
    const pivotKey = this.generatePivotKey(currentRole, targetRole)
    const transitionData = this.careerTransitions[pivotKey] || this.createGenericTransition(currentRole, targetRole)
    
    const analysis = {
      currentRole,
      targetRole,
      transitionData,
      skillGapAnalysis: this.analyzeSkillGaps(resumeData, transitionData),
      keywordTranslations: this.translateKeywords(resumeData, transitionData),
      transferableSkills: this.identifyTransferableSkills(resumeData, transitionData),
      portfolioSuggestions: transitionData.portfolioSuggestions || [],
      actionPlan: this.generateActionPlan(transitionData, resumeData),
      confidenceScore: this.calculateConfidenceScore(resumeData, transitionData)
    }

    return analysis
  }

  // Generate pivot key for specific transitions
  generatePivotKey(currentRole, targetRole) {
    const fromKey = currentRole.toLowerCase().replace(/\s+/g, '-')
    const toKey = targetRole.toLowerCase().replace(/\s+/g, '-')
    return `${fromKey}-to-${toKey}`
  }

  // Create generic transition data for unknown career paths
  createGenericTransition(currentRole, targetRole) {
    return {
      from: currentRole,
      to: targetRole,
      transferableSkills: this.genericTransferableSkills,
      skillGaps: this.generateGenericSkillGaps(targetRole),
      keywordTranslations: {},
      portfolioSuggestions: this.generateGenericPortfolioSuggestions(targetRole)
    }
  }

  // Analyze skill gaps between current and target role
  analyzeSkillGaps(resumeData, transitionData) {
    const currentSkills = this.extractSkills(resumeData)
    const missingSkills = []
    const partialMatches = []
    const strongMatches = []

    transitionData.skillGaps.forEach(targetSkill => {
      const match = this.findSkillMatch(currentSkills, targetSkill)
      if (match.confidence === 'strong') {
        strongMatches.push({ skill: targetSkill, match: match.skill, confidence: match.confidence })
      } else if (match.confidence === 'partial') {
        partialMatches.push({ skill: targetSkill, match: match.skill, confidence: match.confidence })
      } else {
        missingSkills.push({ skill: targetSkill, priority: this.getSkillPriority(targetSkill) })
      }
    })

    return {
      missing: missingSkills.sort((a, b) => b.priority - a.priority),
      partial: partialMatches,
      strong: strongMatches,
      totalGaps: missingSkills.length,
      transferableCount: strongMatches.length + partialMatches.length
    }
  }

  // Translate keywords from current role to target role
  translateKeywords(resumeData, transitionData) {
    const allText = this.extractAllText(resumeData).toLowerCase()
    const translations = []

    Object.entries(transitionData.keywordTranslations).forEach(([current, target]) => {
      if (allText.includes(current.toLowerCase())) {
        translations.push({
          current: current,
          target: target,
          context: this.findContext(resumeData, current),
          suggestion: `Reframe "${current}" as "${target}" in your resume`
        })
      }
    })

    return translations
  }

  // Identify transferable skills from current experience
  identifyTransferableSkills(resumeData, transitionData) {
    const currentSkills = this.extractSkills(resumeData)
    const transferable = []

    Object.entries(transitionData.transferableSkills).forEach(([skill, description]) => {
      const match = this.findSkillMatch(currentSkills, skill)
      if (match.confidence !== 'none') {
        transferable.push({
          skill: skill,
          description: description,
          currentEvidence: this.findEvidence(resumeData, skill),
          targetApplication: description,
          confidence: match.confidence
        })
      }
    })

    return transferable.sort((a, b) => {
      const confidenceOrder = { 'strong': 3, 'partial': 2, 'weak': 1 }
      return confidenceOrder[b.confidence] - confidenceOrder[a.confidence]
    })
  }

  // Generate actionable plan for career transition
  generateActionPlan(transitionData, resumeData) {
    const plan = {
      immediate: [],
      shortTerm: [],
      longTerm: [],
      resumeUpdates: [],
      skillDevelopment: [],
      networking: []
    }

    // Immediate actions (next 30 days)
    plan.immediate.push('Update your resume with transferable skills highlighted')
    plan.immediate.push('Research the target role and industry requirements')
    plan.immediate.push('Identify 3-5 companies where you\'d like to work')

    // Short-term actions (1-3 months)
    plan.shortTerm.push('Start learning the top 3 missing skills')
    plan.shortTerm.push('Create a portfolio project showcasing transferable skills')
    plan.shortTerm.push('Network with professionals in the target field')

    // Long-term actions (3-6 months)
    plan.longTerm.push('Complete relevant certifications or courses')
    plan.longTerm.push('Build 2-3 portfolio projects demonstrating new skills')
    plan.longTerm.push('Apply for entry-level or junior positions in target field')

    // Resume updates
    plan.resumeUpdates.push('Add a "Career Transition" section highlighting transferable skills')
    plan.resumeUpdates.push('Reframe job descriptions using target industry keywords')
    plan.resumeUpdates.push('Include relevant projects and achievements')

    // Skill development
    transitionData.skillGaps.slice(0, 5).forEach(skill => {
      plan.skillDevelopment.push(`Learn ${skill} through online courses or tutorials`)
    })

    // Networking suggestions
    plan.networking.push('Join professional groups and communities in target field')
    plan.networking.push('Attend industry meetups and conferences')
    plan.networking.push('Connect with professionals on LinkedIn')

    return plan
  }

  // Calculate confidence score for transition
  calculateConfidenceScore(resumeData, transitionData) {
    const skillGapAnalysis = this.analyzeSkillGaps(resumeData, transitionData)
    const transferableSkills = this.identifyTransferableSkills(resumeData, transitionData)
    
    const totalSkills = transitionData.skillGaps.length
    const transferableCount = skillGapAnalysis.strong.length + skillGapAnalysis.partial.length
    const transferableRatio = transferableCount / totalSkills

    const experienceYears = this.calculateExperienceYears(resumeData)
    const experienceBonus = Math.min(experienceYears * 5, 20) // Max 20 points for experience

    const baseScore = Math.round(transferableRatio * 60) // Base score from transferable skills
    const totalScore = Math.min(baseScore + experienceBonus, 100)

    return {
      score: totalScore,
      level: this.getConfidenceLevel(totalScore),
      factors: {
        transferableSkills: transferableCount,
        totalSkills: totalSkills,
        experienceYears: experienceYears,
        transferableRatio: Math.round(transferableRatio * 100)
      }
    }
  }

  // Helper methods
  extractSkills(resumeData) {
    const skills = resumeData.skills || []
    const experienceText = this.extractExperienceText(resumeData)
    const allText = this.extractAllText(resumeData).toLowerCase()
    
    // Extract skills from text using common patterns
    const skillPatterns = [
      /\b(?:javascript|python|java|c\+\+|react|node\.?js|sql|html|css)\b/gi,
      /\b(?:leadership|management|communication|analytics|problem solving)\b/gi,
      /\b(?:project management|team collaboration|stakeholder management)\b/gi
    ]
    
    const extractedSkills = []
    skillPatterns.forEach(pattern => {
      const matches = allText.match(pattern)
      if (matches) {
        extractedSkills.push(...matches.map(s => s.toLowerCase()))
      }
    })
    
    return [...new Set([...skills, ...extractedSkills])]
  }

  extractAllText(resumeData) {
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
    
    return text.trim()
  }

  extractExperienceText(resumeData) {
    if (!resumeData.experience) return ''
    return resumeData.experience.map(exp => exp.description || '').join(' ')
  }

  findSkillMatch(currentSkills, targetSkill) {
    const targetLower = targetSkill.toLowerCase()
    
    for (const currentSkill of currentSkills) {
      const currentLower = currentSkill.toLowerCase()
      
      if (currentLower === targetLower) {
        return { skill: currentSkill, confidence: 'strong' }
      }
      
      if (currentLower.includes(targetLower) || targetLower.includes(currentLower)) {
        return { skill: currentSkill, confidence: 'partial' }
      }
      
      // Check for related terms
      if (this.areRelatedSkills(currentLower, targetLower)) {
        return { skill: currentSkill, confidence: 'weak' }
      }
    }
    
    return { skill: null, confidence: 'none' }
  }

  areRelatedSkills(skill1, skill2) {
    const relatedTerms = {
      'programming': ['coding', 'development', 'software'],
      'communication': ['presentation', 'writing', 'speaking'],
      'management': ['leadership', 'supervision', 'coordination'],
      'analysis': ['analytics', 'research', 'evaluation'],
      'design': ['ui', 'ux', 'visual', 'graphic']
    }
    
    for (const [key, terms] of Object.entries(relatedTerms)) {
      if (skill1.includes(key) && terms.some(term => skill2.includes(term))) {
        return true
      }
      if (skill2.includes(key) && terms.some(term => skill1.includes(term))) {
        return true
      }
    }
    
    return false
  }

  getSkillPriority(skill) {
    const highPriority = ['programming', 'data analysis', 'user research', 'project management']
    const mediumPriority = ['communication', 'leadership', 'design', 'marketing']
    
    if (highPriority.some(term => skill.toLowerCase().includes(term))) return 3
    if (mediumPriority.some(term => skill.toLowerCase().includes(term))) return 2
    return 1
  }

  findContext(resumeData, keyword) {
    const experienceText = this.extractExperienceText(resumeData)
    const sentences = experienceText.split(/[.!?]+/)
    
    for (const sentence of sentences) {
      if (sentence.toLowerCase().includes(keyword.toLowerCase())) {
        return sentence.trim()
      }
    }
    
    return 'Found in resume content'
  }

  findEvidence(resumeData, skill) {
    const experienceText = this.extractExperienceText(resumeData)
    const sentences = experienceText.split(/[.!?]+/)
    
    for (const sentence of sentences) {
      if (sentence.toLowerCase().includes(skill.toLowerCase())) {
        return sentence.trim()
      }
    }
    
    return 'Demonstrated through experience'
  }

  calculateExperienceYears(resumeData) {
    if (!resumeData.experience || resumeData.experience.length === 0) return 0
    
    let totalMonths = 0
    resumeData.experience.forEach(exp => {
      if (exp.startDate && exp.endDate) {
        const start = new Date(exp.startDate)
        const end = exp.endDate === 'Present' ? new Date() : new Date(exp.endDate)
        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
        totalMonths += months
      }
    })
    
    return Math.round(totalMonths / 12)
  }

  getConfidenceLevel(score) {
    if (score >= 80) return 'High'
    if (score >= 60) return 'Medium'
    if (score >= 40) return 'Low'
    return 'Very Low'
  }

  generateGenericSkillGaps(targetRole) {
    const roleSkills = {
      'developer': ['Programming languages', 'Version control', 'Testing', 'Databases'],
      'designer': ['Design tools', 'User research', 'Prototyping', 'Design systems'],
      'manager': ['Leadership', 'Strategy', 'Communication', 'Project management'],
      'analyst': ['Data analysis', 'Statistics', 'Visualization', 'Reporting'],
      'marketing': ['Digital marketing', 'Analytics', 'Content creation', 'Campaign management']
    }
    
    const roleKey = Object.keys(roleSkills).find(key => 
      targetRole.toLowerCase().includes(key)
    )
    
    return roleKey ? roleSkills[roleKey] : ['Communication', 'Problem solving', 'Project management']
  }

  generateGenericPortfolioSuggestions(targetRole) {
    return [
      `Create a project that demonstrates your ${targetRole} skills`,
      'Build a portfolio showcasing your transition journey',
      'Document your learning process and key achievements',
      'Include case studies that highlight transferable skills'
    ]
  }
}

// Export the class and convenience function
export { CareerPivotAnalyzer }

export function analyzeCareerPivot(currentRole, targetRole, resumeData) {
  const analyzer = new CareerPivotAnalyzer()
  return analyzer.analyzeCareerPivot(currentRole, targetRole, resumeData)
}

export default CareerPivotAnalyzer
