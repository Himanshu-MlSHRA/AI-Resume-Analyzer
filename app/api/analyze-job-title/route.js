import { NextResponse } from 'next/server'
import PerplexityService from '@/lib/perplexity'

// AI-powered job title analysis with comprehensive skill suggestions
export async function POST(request) {
  try {
    const { jobTitle, industry = "General", experienceLevel = "mid", location = "Global" } = await request.json()

    if (!jobTitle || !jobTitle.trim()) {
      return NextResponse.json(
        { error: 'Job title is required for analysis' },
        { status: 400 }
      )
    }

    // Try AI analysis first, fallback to built-in analysis if it fails
    let analysisResult
    
    if (PerplexityService.isAvailable()) {
      try {
        analysisResult = await analyzeJobTitleWithAI(jobTitle, industry, experienceLevel, location)
      } catch (error) {
        console.log('AI analysis failed, using fallback:', error.message)
        analysisResult = generateFallbackJobAnalysis(jobTitle, industry, experienceLevel, location)
      }
    } else {
      console.log('AI service not available, using fallback analysis')
      analysisResult = generateFallbackJobAnalysis(jobTitle, industry, experienceLevel, location)
    }

    return NextResponse.json({
      success: true,
      data: analysisResult,
      timestamp: new Date().toISOString(),
      source: analysisResult.source || 'fallback'
    })

  } catch (error) {
    console.error('Job title analysis error:', error)
    
    return NextResponse.json(
      { error: 'Failed to analyze job title' },
      { status: 500 }
    )
  }
}

// AI-powered job title analysis
async function analyzeJobTitleWithAI(jobTitle, industry, experienceLevel, location) {
  const prompt = `You are a career expert and job market analyst. Analyze the job title "${jobTitle}" in the ${industry} industry for ${experienceLevel} level professionals in ${location}.

Based on current job market data and industry trends, provide a comprehensive analysis:

**Core Skills Analysis:**
List essential skills required for this role, categorized by:
- Technical Skills: [List 8-12 specific technical skills, tools, programming languages, frameworks]
- Soft Skills: [List 5-8 essential soft skills like communication, leadership, problem-solving]
- Industry-Specific Skills: [List 4-6 domain knowledge, certifications, methodologies]
- Emerging Skills: [List 4-6 new technologies, trends, future skills]

**Skill Popularity Rankings:**
Rank skills by current market demand:
- Popular: [Top 5 most commonly required skills in job postings]
- Trending: [Top 5 fastest-growing skills in demand]
- Reliable: [Top 5 consistently in-demand skills over time]

**Market Analysis:**
- Demand Level: [Very High/High/Moderate/Low]
- Salary Range: [Realistic salary range for this role and level]
- Growth Rate: [Rapidly Growing/Growing/Stable/Declining]
- Key Industries: [List 4-6 industries hiring for this role]

**Development Recommendations:**
- Priority Skills: [Top 5 skills to learn first for career advancement]
- Learning Resources: [Specific courses, platforms, certifications]
- Timeline: [Realistic timeframe to develop these skills]

**Career Progression:**
- Entry Level: [3-4 entry-level job titles]
- Mid Level: [3-4 mid-level job titles]
- Senior Level: [3-4 senior-level job titles]
- Alternative Paths: [3-4 related career paths]

Format your response exactly as shown above with clear section headers.`

  try {
    const response = await fetch(PerplexityService.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k-online',
        messages: [
          {
            role: 'system',
            content: 'You are a career expert and job market analyst. Provide detailed, accurate, and actionable insights about job roles, skills, and career development. Focus on current market trends and practical advice.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
        top_p: 0.9,
      }),
    })

    if (response.ok) {
      const data = await response.json()
      
      if (data.choices && data.choices[0] && data.choices[0].message) {
        return parseAIJobAnalysis(data, jobTitle, industry, experienceLevel)
      } else {
        throw new Error('Invalid AI response structure')
      }
    } else {
      throw new Error(`AI API error: ${response.status}`)
    }
  } catch (error) {
    console.error('AI job analysis error:', error)
    throw error
  }
}

// Parse AI response for job analysis
function parseAIJobAnalysis(data, jobTitle, industry, experienceLevel) {
  const content = data.choices[0].message.content
  
  return {
    jobTitle,
    industry,
    experienceLevel,
    coreSkills: extractSkillsSection(content, 'Core Skills'),
    popularityRankings: extractRankingsSection(content, 'Popularity Rankings'),
    marketAnalysis: extractMarketSection(content, 'Market Analysis'),
    developmentRecommendations: extractRecommendationsSection(content, 'Development Recommendations'),
    careerProgression: extractProgressionSection(content, 'Career Progression'),
    source: 'ai',
    rawContent: content
  }
}

// Extract skills section from AI response
function extractSkillsSection(content, sectionName) {
  const section = extractSection(content, sectionName)
  
  if (!section) {
    return {
      technical: [],
      soft: [],
      industrySpecific: [],
      emerging: []
    }
  }
  
  // Parse the section to extract categorized skills
  const lines = section.split('\n').filter(line => line.trim())
  const skills = {
    technical: [],
    soft: [],
    industrySpecific: [],
    emerging: []
  }
  
  let currentCategory = 'technical'
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase()
    if (lineLower.includes('technical') || lineLower.includes('programming') || lineLower.includes('tools')) {
      currentCategory = 'technical'
    } else if (lineLower.includes('soft') || lineLower.includes('communication') || lineLower.includes('leadership')) {
      currentCategory = 'soft'
    } else if (lineLower.includes('industry') || lineLower.includes('domain') || lineLower.includes('certification')) {
      currentCategory = 'industrySpecific'
    } else if (lineLower.includes('emerging') || lineLower.includes('new') || lineLower.includes('trend')) {
      currentCategory = 'emerging'
    } else if (line.trim() && !lineLower.includes(':')) {
      // Extract skill from line
      const skill = line.replace(/^[-•*]\s*/, '').trim()
      if (skill && skills[currentCategory]) {
        skills[currentCategory].push(skill)
      }
    }
  })
  
  return skills
}

// Extract popularity rankings section
function extractRankingsSection(content, sectionName) {
  const section = extractSection(content, sectionName)
  
  if (!section) {
    return {
      popular: [],
      trending: [],
      reliable: []
    }
  }
  
  const lines = section.split('\n').filter(line => line.trim())
  const rankings = {
    popular: [],
    trending: [],
    reliable: []
  }
  
  let currentRanking = 'popular'
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase()
    if (lineLower.includes('popular')) {
      currentRanking = 'popular'
    } else if (lineLower.includes('trending') || lineLower.includes('fastest-growing')) {
      currentRanking = 'trending'
    } else if (lineLower.includes('reliable') || lineLower.includes('consistent')) {
      currentRanking = 'reliable'
    } else if (line.trim() && !lineLower.includes(':')) {
      const skill = line.replace(/^[-•*]\s*/, '').trim()
      if (skill && rankings[currentRanking]) {
        rankings[currentRanking].push(skill)
      }
    }
  })
  
  return rankings
}

// Extract market analysis section
function extractMarketSection(content, sectionName) {
  const section = extractSection(content, sectionName)
  
  if (!section) {
    return {
      demand: 'High',
      salaryRange: '$50,000 - $100,000',
      growth: 'Growing',
      keyIndustries: [industry]
    }
  }
  
  // Parse market analysis
  const lines = section.split('\n').filter(line => line.trim())
  const analysis = {
    demand: 'High',
    salaryRange: '$50,000 - $100,000',
    growth: 'Growing',
    keyIndustries: []
  }
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase()
    if (lineLower.includes('demand')) {
      analysis.demand = line.split(':')[1]?.trim() || 'High'
    } else if (lineLower.includes('salary')) {
      analysis.salaryRange = line.split(':')[1]?.trim() || '$50,000 - $100,000'
    } else if (lineLower.includes('growth')) {
      analysis.growth = line.split(':')[1]?.trim() || 'Growing'
    } else if (lineLower.includes('industry')) {
      const industries = line.split(':')[1]?.split(',').map(i => i.trim()) || []
      analysis.keyIndustries = industries
    }
  })
  
  return analysis
}

// Extract development recommendations section
function extractRecommendationsSection(content, sectionName) {
  const section = extractSection(content, sectionName)
  
  if (!section) {
    return {
      prioritySkills: [],
      resources: [],
      timeline: '3-6 months'
    }
  }
  
  const lines = section.split('\n').filter(line => line.trim())
  const recommendations = {
    prioritySkills: [],
    resources: [],
    timeline: '3-6 months'
  }
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase()
    if (lineLower.includes('priority') || lineLower.includes('first')) {
      const skill = line.replace(/^[-•*]\s*/, '').trim()
      if (skill) recommendations.prioritySkills.push(skill)
    } else if (lineLower.includes('resource') || lineLower.includes('learn')) {
      const resource = line.replace(/^[-•*]\s*/, '').trim()
      if (resource) recommendations.resources.push(resource)
    } else if (lineLower.includes('timeline') || lineLower.includes('time')) {
      recommendations.timeline = line.split(':')[1]?.trim() || '3-6 months'
    }
  })
  
  return recommendations
}

// Extract career progression section
function extractProgressionSection(content, sectionName) {
  const section = extractSection(content, sectionName)
  
  if (!section) {
    return {
      entryLevel: [],
      midLevel: [],
      seniorLevel: [],
      alternativePaths: []
    }
  }
  
  const lines = section.split('\n').filter(line => line.trim())
  const progression = {
    entryLevel: [],
    midLevel: [],
    seniorLevel: [],
    alternativePaths: []
  }
  
  let currentLevel = 'entryLevel'
  
  lines.forEach(line => {
    const lineLower = line.toLowerCase()
    if (lineLower.includes('entry') || lineLower.includes('junior')) {
      currentLevel = 'entryLevel'
    } else if (lineLower.includes('mid') || lineLower.includes('intermediate')) {
      currentLevel = 'midLevel'
    } else if (lineLower.includes('senior') || lineLower.includes('lead')) {
      currentLevel = 'seniorLevel'
    } else if (lineLower.includes('alternative') || lineLower.includes('path')) {
      currentLevel = 'alternativePaths'
    } else if (line.trim() && !lineLower.includes(':')) {
      const item = line.replace(/^[-•*]\s*/, '').trim()
      if (item && progression[currentLevel]) {
        progression[currentLevel].push(item)
      }
    }
  })
  
  return progression
}

// Generate fallback job analysis when AI is not available
function generateFallbackJobAnalysis(jobTitle, industry, experienceLevel, location) {
  const jobTitleLower = jobTitle.toLowerCase()
  
  // Determine job category and generate appropriate skills based on current market data
  let coreSkills, popularityRankings, marketAnalysis, developmentRecommendations, careerProgression
  
  // More specific job title detection for better skill recommendations
  if (jobTitleLower.includes('frontend') || jobTitleLower.includes('front-end')) {
    coreSkills = {
      technical: [
        'JavaScript', 'TypeScript', 'React', 'Vue.js', 'Angular', 'HTML5', 'CSS3', 'SASS/SCSS', 'Webpack', 'Jest'
      ],
      soft: [
        'UI/UX Design', 'Cross-browser Compatibility', 'Performance Optimization', 'Accessibility', 'Responsive Design'
      ],
      industrySpecific: [
        'Component Architecture', 'State Management', 'Progressive Web Apps', 'Design Systems', 'Frontend Testing'
      ],
      emerging: [
        'WebAssembly', 'GraphQL', 'Micro-frontends', 'JAMstack', 'Web Components'
      ]
    }
    popularityRankings = {
      popular: ['JavaScript', 'React', 'HTML5', 'CSS3', 'TypeScript'],
      trending: ['WebAssembly', 'GraphQL', 'Micro-frontends', 'JAMstack', 'Web Components'],
      reliable: ['JavaScript', 'HTML5', 'CSS3', 'Responsive Design', 'Cross-browser Compatibility']
    }
    marketAnalysis = {
      demand: 'Very High',
      salaryRange: '$55,000 - $130,000',
      growth: 'Rapidly Growing',
      keyIndustries: ['Technology', 'E-commerce', 'Fintech', 'Healthcare', 'Media']
    }
    developmentRecommendations = {
      prioritySkills: ['TypeScript', 'React Advanced', 'Performance Optimization', 'Accessibility', 'Testing'],
      resources: ['React Documentation', 'TypeScript Handbook', 'Web Performance Course', 'A11y Guidelines', 'Jest Testing'],
      timeline: '3-6 months'
    }
    careerProgression = {
      entryLevel: ['Junior Frontend Developer', 'Frontend Developer', 'UI Developer', 'Web Developer'],
      midLevel: ['Senior Frontend Developer', 'Frontend Engineer', 'UI/UX Developer', 'Frontend Lead'],
      seniorLevel: ['Principal Frontend Engineer', 'Frontend Architect', 'Engineering Manager', 'Tech Lead'],
      alternativePaths: ['Full Stack Developer', 'UI/UX Designer', 'Product Manager', 'Technical Writer']
    }
  } else if (jobTitleLower.includes('backend') || jobTitleLower.includes('back-end')) {
    coreSkills = {
      technical: [
        'Python', 'Java', 'C#', 'Node.js', 'Go', 'Rust', 'SQL', 'MongoDB', 'Redis', 'Docker'
      ],
      soft: [
        'System Design', 'API Design', 'Database Optimization', 'Security', 'Scalability'
      ],
      industrySpecific: [
        'RESTful APIs', 'Microservices', 'Message Queues', 'Caching Strategies', 'Load Balancing'
      ],
      emerging: [
        'Serverless', 'GraphQL', 'Event-driven Architecture', 'Kubernetes', 'Edge Computing'
      ]
    }
    popularityRankings = {
      popular: ['Python', 'Java', 'Node.js', 'SQL', 'Docker'],
      trending: ['Serverless', 'GraphQL', 'Event-driven Architecture', 'Kubernetes', 'Edge Computing'],
      reliable: ['Python', 'Java', 'SQL', 'System Design', 'API Design']
    }
    marketAnalysis = {
      demand: 'Very High',
      salaryRange: '$65,000 - $160,000',
      growth: 'Rapidly Growing',
      keyIndustries: ['Technology', 'Finance', 'Healthcare', 'E-commerce', 'Cloud Services']
    }
    developmentRecommendations = {
      prioritySkills: ['System Design', 'Microservices', 'Cloud Architecture', 'Security', 'Performance'],
      resources: ['System Design Interviews', 'AWS Training', 'Microservices Patterns', 'Security Best Practices', 'Performance Tuning'],
      timeline: '6-12 months'
    }
    careerProgression = {
      entryLevel: ['Junior Backend Developer', 'Backend Developer', 'API Developer', 'Server Developer'],
      midLevel: ['Senior Backend Developer', 'Backend Engineer', 'API Engineer', 'Backend Lead'],
      seniorLevel: ['Principal Backend Engineer', 'Backend Architect', 'Engineering Manager', 'Tech Lead'],
      alternativePaths: ['Full Stack Developer', 'DevOps Engineer', 'Data Engineer', 'System Architect']
    }
  } else if (jobTitleLower.includes('fullstack') || jobTitleLower.includes('full-stack')) {
    coreSkills = {
      technical: [
        'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'SQL', 'MongoDB', 'Docker', 'AWS', 'Git'
      ],
      soft: [
        'End-to-end Development', 'System Integration', 'Problem Solving', 'Communication', 'Project Management'
      ],
      industrySpecific: [
        'Full-stack Architecture', 'API Development', 'Database Design', 'DevOps', 'Agile/Scrum'
      ],
      emerging: [
        'JAMstack', 'Serverless', 'Microservices', 'AI Integration', 'Cloud-native Development'
      ]
    }
    popularityRankings = {
      popular: ['JavaScript', 'React', 'Node.js', 'SQL', 'Git'],
      trending: ['JAMstack', 'Serverless', 'Microservices', 'AI Integration', 'Cloud-native Development'],
      reliable: ['JavaScript', 'SQL', 'Problem Solving', 'Communication', 'Git']
    }
    marketAnalysis = {
      demand: 'Very High',
      salaryRange: '$60,000 - $150,000',
      growth: 'Rapidly Growing',
      keyIndustries: ['Technology', 'Finance', 'Healthcare', 'E-commerce', 'Startups']
    }
    developmentRecommendations = {
      prioritySkills: ['Cloud Computing', 'System Design', 'DevOps', 'AI Integration', 'Leadership'],
      resources: ['AWS Training', 'System Design Interviews', 'DevOps Courses', 'AI/ML Basics', 'Leadership Training'],
      timeline: '6-12 months'
    }
    careerProgression = {
      entryLevel: ['Junior Full Stack Developer', 'Full Stack Developer', 'Web Developer', 'Software Developer'],
      midLevel: ['Senior Full Stack Developer', 'Full Stack Engineer', 'Software Engineer', 'Full Stack Lead'],
      seniorLevel: ['Principal Full Stack Engineer', 'Full Stack Architect', 'Engineering Manager', 'Tech Lead'],
      alternativePaths: ['Frontend Developer', 'Backend Developer', 'DevOps Engineer', 'Product Manager']
    }
  } else if (jobTitleLower.includes('data') && (jobTitleLower.includes('scientist') || jobTitleLower.includes('analyst'))) {
    coreSkills = {
      technical: [
        'Python', 'R', 'SQL', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Jupyter', 'Tableau'
      ],
      soft: [
        'Statistical Analysis', 'Data Visualization', 'Critical Thinking', 'Business Acumen', 'Communication'
      ],
      industrySpecific: [
        'Machine Learning', 'Statistical Modeling', 'Data Mining', 'A/B Testing', 'Predictive Analytics'
      ],
      emerging: [
        'Deep Learning', 'NLP', 'Computer Vision', 'MLOps', 'AutoML'
      ]
    }
    popularityRankings = {
      popular: ['Python', 'SQL', 'Machine Learning', 'Data Visualization', 'Statistical Analysis'],
      trending: ['Deep Learning', 'NLP', 'Computer Vision', 'MLOps', 'AutoML'],
      reliable: ['Python', 'SQL', 'Statistical Analysis', 'Data Visualization', 'Critical Thinking']
    }
    marketAnalysis = {
      demand: 'Very High',
      salaryRange: '$70,000 - $180,000',
      growth: 'Rapidly Growing',
      keyIndustries: ['Technology', 'Finance', 'Healthcare', 'E-commerce', 'Consulting']
    }
    developmentRecommendations = {
      prioritySkills: ['Deep Learning', 'MLOps', 'Big Data', 'Cloud ML', 'Business Intelligence'],
      resources: ['Deep Learning Specialization', 'MLOps Course', 'Big Data Technologies', 'Cloud ML Platforms', 'BI Tools'],
      timeline: '6-12 months'
    }
    careerProgression = {
      entryLevel: ['Junior Data Scientist', 'Data Analyst', 'Research Analyst', 'Business Analyst'],
      midLevel: ['Data Scientist', 'Senior Data Scientist', 'ML Engineer', 'Data Engineer'],
      seniorLevel: ['Principal Data Scientist', 'Data Science Manager', 'Head of Data', 'Chief Data Officer'],
      alternativePaths: ['ML Engineer', 'Data Engineer', 'Business Intelligence', 'Product Manager']
    }
  } else if (jobTitleLower.includes('devops') || jobTitleLower.includes('sre')) {
    coreSkills = {
      technical: [
        'Docker', 'Kubernetes', 'AWS', 'Azure', 'Terraform', 'Jenkins', 'GitLab CI', 'Prometheus', 'Grafana', 'Linux'
      ],
      soft: [
        'Infrastructure as Code', 'Monitoring', 'Incident Response', 'Collaboration', 'Automation'
      ],
      industrySpecific: [
        'CI/CD Pipelines', 'Container Orchestration', 'Cloud Architecture', 'Security', 'Performance Optimization'
      ],
      emerging: [
        'GitOps', 'Service Mesh', 'Edge Computing', 'AI/ML Infrastructure', 'Zero-trust Security'
      ]
    }
    popularityRankings = {
      popular: ['Docker', 'Kubernetes', 'AWS', 'Linux', 'CI/CD'],
      trending: ['GitOps', 'Service Mesh', 'Edge Computing', 'AI/ML Infrastructure', 'Zero-trust Security'],
      reliable: ['Docker', 'Linux', 'CI/CD', 'Monitoring', 'Automation']
    }
    marketAnalysis = {
      demand: 'Very High',
      salaryRange: '$75,000 - $170,000',
      growth: 'Rapidly Growing',
      keyIndustries: ['Technology', 'Cloud Services', 'Finance', 'Healthcare', 'E-commerce']
    }
    developmentRecommendations = {
      prioritySkills: ['Kubernetes Advanced', 'Security', 'Monitoring', 'Automation', 'Cloud Architecture'],
      resources: ['Kubernetes Certification', 'Security Training', 'Monitoring Tools', 'Automation Scripts', 'Cloud Architecture'],
      timeline: '6-12 months'
    }
    careerProgression = {
      entryLevel: ['Junior DevOps Engineer', 'DevOps Engineer', 'Site Reliability Engineer', 'Infrastructure Engineer'],
      midLevel: ['Senior DevOps Engineer', 'Senior SRE', 'Platform Engineer', 'DevOps Lead'],
      seniorLevel: ['Principal DevOps Engineer', 'DevOps Architect', 'Engineering Manager', 'Tech Lead'],
      alternativePaths: ['Cloud Architect', 'Security Engineer', 'Backend Developer', 'Infrastructure Manager']
    }
  } else if (jobTitleLower.includes('manager') || jobTitleLower.includes('lead')) {
    coreSkills = {
      technical: [
        'Project Management', 'Agile/Scrum', 'Budget Management', 'Risk Assessment', 'Data Analysis'
      ],
      soft: [
        'Leadership', 'Communication', 'Team Building', 'Conflict Resolution', 'Strategic Thinking'
      ],
      industrySpecific: [
        'Performance Management', 'Resource Planning', 'Stakeholder Management', 'Process Improvement'
      ],
      emerging: [
        'Remote Team Management', 'Digital Transformation', 'AI Integration', 'Sustainability Management'
      ]
    }
    popularityRankings = {
      popular: ['Leadership', 'Communication', 'Project Management', 'Team Building', 'Strategic Thinking'],
      trending: ['AI Integration', 'Digital Transformation', 'Remote Management', 'Data Analytics', 'Agile/Scrum'],
      reliable: ['Leadership', 'Communication', 'Project Management', 'Problem Solving', 'Team Building']
    }
    marketAnalysis = {
      demand: 'High',
      salaryRange: '$70,000 - $180,000',
      growth: 'Steady Growth',
      keyIndustries: ['Technology', 'Finance', 'Healthcare', 'Consulting', 'Manufacturing']
    }
    developmentRecommendations = {
      prioritySkills: ['Digital Transformation', 'Data Analytics', 'Remote Leadership', 'AI Integration', 'Change Management'],
      resources: ['MBA Programs', 'Leadership Certifications', 'Data Analytics Courses', 'Management Training', 'Executive Coaching'],
      timeline: '12-18 months'
    }
    careerProgression = {
      entryLevel: ['Team Lead', 'Assistant Manager', 'Project Coordinator'],
      midLevel: ['Manager', 'Senior Manager', 'Department Head'],
      seniorLevel: ['Director', 'VP', 'C-Level Executive'],
      alternativePaths: ['Product Manager', 'Operations Manager', 'Strategy Consultant', 'Entrepreneur']
    }
  } else {
    // Generic analysis for other job titles
    coreSkills = {
      technical: [
        'Microsoft Office', 'Data Analysis', 'Project Management', 'Communication Tools', 'Industry Software'
      ],
      soft: [
        'Communication', 'Problem Solving', 'Teamwork', 'Time Management', 'Adaptability'
      ],
      industrySpecific: [
        'Industry Knowledge', 'Regulatory Compliance', 'Quality Assurance', 'Customer Service'
      ],
      emerging: [
        'Digital Skills', 'Automation', 'Data Analytics', 'Remote Work', 'Sustainability'
      ]
    }
    popularityRankings = {
      popular: ['Communication', 'Microsoft Office', 'Problem Solving', 'Teamwork', 'Time Management'],
      trending: ['Data Analytics', 'Digital Skills', 'Remote Work', 'AI Tools', 'Automation'],
      reliable: ['Communication', 'Problem Solving', 'Teamwork', 'Microsoft Office', 'Industry Knowledge']
    }
    marketAnalysis = {
      demand: 'Moderate',
      salaryRange: '$40,000 - $80,000',
      growth: 'Steady',
      keyIndustries: [industry, 'General Business', 'Services', 'Manufacturing']
    }
    developmentRecommendations = {
      prioritySkills: ['Data Analytics', 'Digital Skills', 'Leadership', 'Industry Certifications', 'Communication'],
      resources: ['Online Courses', 'Industry Certifications', 'Professional Development', 'Networking', 'Mentorship'],
      timeline: '6-12 months'
    }
    careerProgression = {
      entryLevel: ['Entry Level', 'Assistant', 'Coordinator', 'Specialist'],
      midLevel: ['Analyst', 'Senior Specialist', 'Team Lead', 'Supervisor'],
      seniorLevel: ['Manager', 'Senior Manager', 'Director', 'VP'],
      alternativePaths: ['Consultant', 'Freelancer', 'Entrepreneur', 'Industry Expert']
    }
  }
  
  return {
    jobTitle,
    industry,
    experienceLevel,
    coreSkills,
    popularityRankings,
    marketAnalysis,
    developmentRecommendations,
    careerProgression,
    source: 'fallback'
  }
}

// Helper function to extract sections from content
function extractSection(content, sectionName) {
  if (!content || !sectionName) return ''
  
  const patterns = [
    new RegExp(`${sectionName}:\\s*([\\s\\S]*?)(?=\\n\\n|$)`, 'i'),
    new RegExp(`${sectionName}:\\s*([\\s\\S]*?)(?=\\n[A-Z][a-z]+:|$)`, 'i'),
    new RegExp(`${sectionName}:\\s*([\\s\\S]*?)(?=\\n-|$)`, 'i'),
    new RegExp(`${sectionName}:\\s*([\\s\\S]*?)(?=\\n\\d+\\.|$)`, 'i')
  ]
  
  for (const pattern of patterns) {
    const match = content.match(pattern)
    if (match && match[1] && match[1].trim()) {
      return match[1].trim()
    }
  }
  
  return ''
}