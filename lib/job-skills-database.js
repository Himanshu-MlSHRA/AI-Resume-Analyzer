// Comprehensive job skills database with industry-specific requirements
export const JOB_SKILLS_DATABASE = {
  // Technology & Software Development
  "software-developer": {
    title: "Software Developer",
    industries: ["Technology", "Software", "Fintech", "Healthcare Tech"],
    requiredSkills: [
      "Programming Languages (JavaScript, Python, Java, C++, etc.)",
      "Version Control (Git)",
      "Software Development Lifecycle",
      "Problem Solving",
      "Code Review",
      "Testing & Debugging"
    ],
    preferredSkills: [
      "Cloud Platforms (AWS, Azure, GCP)",
      "Database Management (SQL, NoSQL)",
      "API Development",
      "Agile/Scrum Methodologies",
      "DevOps Practices",
      "Machine Learning",
      "Mobile Development"
    ],
    keywords: [
      "Full-stack", "Frontend", "Backend", "API", "REST", "GraphQL",
      "Microservices", "Docker", "Kubernetes", "CI/CD", "TDD", "BDD"
    ],
    salaryRange: { min: 60000, max: 150000 },
    experienceLevels: ["Entry", "Mid", "Senior", "Lead"]
  },

  "data-scientist": {
    title: "Data Scientist",
    industries: ["Technology", "Finance", "Healthcare", "E-commerce"],
    requiredSkills: [
      "Python/R Programming",
      "Statistics & Mathematics",
      "Machine Learning",
      "Data Analysis",
      "SQL",
      "Data Visualization"
    ],
    preferredSkills: [
      "Deep Learning",
      "Big Data Technologies (Hadoop, Spark)",
      "Cloud Computing",
      "Natural Language Processing",
      "Computer Vision",
      "A/B Testing",
      "Business Intelligence"
    ],
    keywords: [
      "Machine Learning", "AI", "Predictive Modeling", "Data Mining",
      "TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-learn"
    ],
    salaryRange: { min: 80000, max: 180000 },
    experienceLevels: ["Entry", "Mid", "Senior", "Principal"]
  },

  "product-manager": {
    title: "Product Manager",
    industries: ["Technology", "E-commerce", "SaaS", "Fintech"],
    requiredSkills: [
      "Product Strategy",
      "Market Research",
      "User Experience (UX)",
      "Project Management",
      "Analytics",
      "Communication"
    ],
    preferredSkills: [
      "Agile/Scrum",
      "A/B Testing",
      "Customer Research",
      "Business Analysis",
      "Technical Understanding",
      "Leadership",
      "Data Analysis"
    ],
    keywords: [
      "Product Roadmap", "User Stories", "MVP", "KPI", "Metrics",
      "Stakeholder Management", "Cross-functional", "Go-to-Market"
    ],
    salaryRange: { min: 70000, max: 160000 },
    experienceLevels: ["Associate", "Mid", "Senior", "Director"]
  },

  "marketing-manager": {
    title: "Marketing Manager",
    industries: ["Marketing", "E-commerce", "Technology", "Retail"],
    requiredSkills: [
      "Digital Marketing",
      "Content Marketing",
      "Social Media Marketing",
      "Email Marketing",
      "Analytics",
      "Brand Management"
    ],
    preferredSkills: [
      "SEO/SEM",
      "Marketing Automation",
      "CRM Systems",
      "A/B Testing",
      "Budget Management",
      "Team Leadership",
      "Campaign Management"
    ],
    keywords: [
      "ROI", "Conversion Rate", "Lead Generation", "Customer Acquisition",
      "Marketing Funnel", "Content Strategy", "Influencer Marketing"
    ],
    salaryRange: { min: 50000, max: 120000 },
    experienceLevels: ["Coordinator", "Manager", "Senior Manager", "Director"]
  },

  "financial-analyst": {
    title: "Financial Analyst",
    industries: ["Finance", "Banking", "Investment", "Corporate"],
    requiredSkills: [
      "Financial Modeling",
      "Excel Advanced",
      "Financial Analysis",
      "Accounting Principles",
      "Data Analysis",
      "Risk Assessment"
    ],
    preferredSkills: [
      "SQL",
      "Power BI/Tableau",
      "Python/R",
      "Valuation Methods",
      "Investment Analysis",
      "Regulatory Compliance",
      "Presentation Skills"
    ],
    keywords: [
      "DCF", "NPV", "IRR", "ROI", "Financial Statements", "Budgeting",
      "Forecasting", "Due Diligence", "Portfolio Management"
    ],
    salaryRange: { min: 55000, max: 130000 },
    experienceLevels: ["Analyst", "Senior Analyst", "Associate", "VP"]
  },

  "sales-manager": {
    title: "Sales Manager",
    industries: ["Sales", "Technology", "Manufacturing", "Services"],
    requiredSkills: [
      "Sales Strategy",
      "Customer Relationship Management",
      "Lead Generation",
      "Negotiation",
      "Team Management",
      "Sales Analytics"
    ],
    preferredSkills: [
      "CRM Systems (Salesforce)",
      "Sales Automation",
      "Account Management",
      "Business Development",
      "Pipeline Management",
      "Training & Development",
      "Market Analysis"
    ],
    keywords: [
      "Sales Pipeline", "Quota", "Cold Calling", "Prospecting",
      "Customer Acquisition", "Revenue Growth", "Sales Process"
    ],
    salaryRange: { min: 60000, max: 140000 },
    experienceLevels: ["Representative", "Manager", "Senior Manager", "Director"]
  },

  "hr-manager": {
    title: "HR Manager",
    industries: ["Human Resources", "Corporate", "Technology", "Healthcare"],
    requiredSkills: [
      "Recruitment & Selection",
      "Employee Relations",
      "Performance Management",
      "HR Policies",
      "Compliance",
      "Communication"
    ],
    preferredSkills: [
      "HRIS Systems",
      "Training & Development",
      "Compensation & Benefits",
      "Organizational Development",
      "Employment Law",
      "Diversity & Inclusion",
      "Analytics"
    ],
    keywords: [
      "Talent Acquisition", "Onboarding", "Employee Engagement",
      "Performance Reviews", "HR Analytics", "Workplace Culture"
    ],
    salaryRange: { min: 50000, max: 110000 },
    experienceLevels: ["Coordinator", "Manager", "Senior Manager", "Director"]
  },

  "project-manager": {
    title: "Project Manager",
    industries: ["Technology", "Construction", "Healthcare", "Finance"],
    requiredSkills: [
      "Project Planning",
      "Risk Management",
      "Budget Management",
      "Team Leadership",
      "Communication",
      "Time Management"
    ],
    preferredSkills: [
      "Agile/Scrum",
      "Project Management Tools (Jira, Asana)",
      "Stakeholder Management",
      "Quality Management",
      "Change Management",
      "Resource Planning",
      "Reporting"
    ],
    keywords: [
      "Project Scope", "Timeline", "Milestones", "Deliverables",
      "Risk Assessment", "Resource Allocation", "Project Charter"
    ],
    salaryRange: { min: 60000, max: 130000 },
    experienceLevels: ["Coordinator", "Manager", "Senior Manager", "Director"]
  },

  "designer": {
    title: "Designer",
    industries: ["Design", "Technology", "Marketing", "E-commerce"],
    requiredSkills: [
      "Design Software (Adobe Creative Suite)",
      "User Experience (UX)",
      "User Interface (UI)",
      "Visual Design",
      "Typography",
      "Color Theory"
    ],
    preferredSkills: [
      "Prototyping Tools (Figma, Sketch)",
      "Web Design",
      "Mobile Design",
      "Brand Design",
      "Design Systems",
      "User Research",
      "Animation"
    ],
    keywords: [
      "Wireframing", "Prototyping", "Design Thinking", "Responsive Design",
      "Accessibility", "Design Systems", "User Journey"
    ],
    salaryRange: { min: 45000, max: 100000 },
    experienceLevels: ["Junior", "Mid", "Senior", "Lead"]
  },

  "consultant": {
    title: "Consultant",
    industries: ["Consulting", "Technology", "Finance", "Healthcare"],
    requiredSkills: [
      "Problem Solving",
      "Analytical Thinking",
      "Communication",
      "Presentation Skills",
      "Client Management",
      "Industry Knowledge"
    ],
    preferredSkills: [
      "Data Analysis",
      "Project Management",
      "Business Strategy",
      "Change Management",
      "Process Improvement",
      "Team Leadership",
      "Technical Skills"
    ],
    keywords: [
      "Business Analysis", "Process Optimization", "Strategic Planning",
      "Client Engagement", "Solution Design", "Implementation"
    ],
    salaryRange: { min: 60000, max: 150000 },
    experienceLevels: ["Associate", "Senior Associate", "Manager", "Partner"]
  }
}

// Industry-specific insights and trends
export const INDUSTRY_INSIGHTS = {
  "Technology": {
    trends: [
      "AI and Machine Learning integration",
      "Cloud-first architecture",
      "Remote work adaptation",
      "Cybersecurity focus",
      "DevOps and automation"
    ],
    inDemandSkills: [
      "Cloud Computing (AWS, Azure, GCP)",
      "Machine Learning/AI",
      "Cybersecurity",
      "DevOps",
      "Data Science",
      "Mobile Development"
    ],
    salaryGrowth: "High",
    jobGrowth: "Rapid"
  },
  "Finance": {
    trends: [
      "Digital transformation",
      "Fintech integration",
      "Regulatory compliance",
      "Risk management",
      "Sustainable finance"
    ],
    inDemandSkills: [
      "Financial Modeling",
      "Risk Management",
      "Data Analysis",
      "Regulatory Compliance",
      "Blockchain",
      "Python/R Programming"
    ],
    salaryGrowth: "Moderate",
    jobGrowth: "Stable"
  },
  "Healthcare": {
    trends: [
      "Telemedicine expansion",
      "AI in diagnostics",
      "Digital health records",
      "Precision medicine",
      "Healthcare analytics"
    ],
    inDemandSkills: [
      "Healthcare Analytics",
      "Electronic Health Records",
      "Telemedicine",
      "Data Privacy",
      "Clinical Research",
      "Healthcare IT"
    ],
    salaryGrowth: "High",
    jobGrowth: "Rapid"
  },
  "Marketing": {
    trends: [
      "Personalization at scale",
      "Privacy-first marketing",
      "Video content dominance",
      "Influencer marketing",
      "Marketing automation"
    ],
    inDemandSkills: [
      "Marketing Automation",
      "Data Analytics",
      "Content Marketing",
      "Social Media Marketing",
      "SEO/SEM",
      "Customer Experience"
    ],
    salaryGrowth: "Moderate",
    jobGrowth: "Moderate"
  }
}

// ATS (Applicant Tracking System) optimization keywords
export const ATS_KEYWORDS = {
  actionVerbs: [
    "Achieved", "Implemented", "Managed", "Developed", "Created",
    "Led", "Improved", "Increased", "Reduced", "Optimized",
    "Designed", "Built", "Launched", "Coordinated", "Executed"
  ],
  quantifiers: [
    "Increased by X%", "Reduced by X%", "Managed team of X",
    "Generated $X revenue", "Improved efficiency by X%",
    "Reduced costs by $X", "Completed X projects"
  ],
  technicalTerms: [
    "API", "Database", "Framework", "Algorithm", "Protocol",
    "Architecture", "Integration", "Automation", "Optimization"
  ],
  softSkills: [
    "Leadership", "Communication", "Problem-solving", "Teamwork",
    "Adaptability", "Time Management", "Critical Thinking", "Creativity"
  ]
}

// Career progression paths
export const CAREER_PATHS = {
  "software-developer": {
    progression: [
      "Junior Developer",
      "Software Developer",
      "Senior Developer",
      "Lead Developer",
      "Technical Architect",
      "Engineering Manager"
    ],
    alternativePaths: [
      "Product Manager",
      "DevOps Engineer",
      "Data Scientist",
      "Technical Consultant"
    ]
  },
  "data-scientist": {
    progression: [
      "Data Analyst",
      "Junior Data Scientist",
      "Data Scientist",
      "Senior Data Scientist",
      "Principal Data Scientist",
      "Head of Data Science"
    ],
    alternativePaths: [
      "Machine Learning Engineer",
      "Data Engineer",
      "Business Intelligence Analyst",
      "Research Scientist"
    ]
  },
  "marketing-manager": {
    progression: [
      "Marketing Coordinator",
      "Marketing Specialist",
      "Marketing Manager",
      "Senior Marketing Manager",
      "Marketing Director",
      "VP of Marketing"
    ],
    alternativePaths: [
      "Product Marketing Manager",
      "Digital Marketing Manager",
      "Brand Manager",
      "Growth Manager"
    ]
  }
}

export function getJobSkills(jobTitle) {
  const normalizedTitle = jobTitle.toLowerCase().replace(/\s+/g, '-')
  return JOB_SKILLS_DATABASE[normalizedTitle] || null
}

export function findMatchingJobs(skills) {
  const matches = []
  
  Object.entries(JOB_SKILLS_DATABASE).forEach(([key, job]) => {
    const skillMatches = skills.filter(skill => 
      job.requiredSkills.some(required => 
        required.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(required.toLowerCase())
      ) ||
      job.preferredSkills.some(preferred => 
        preferred.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(preferred.toLowerCase())
      )
    )
    
    if (skillMatches.length > 0) {
      matches.push({
        jobKey: key,
        jobTitle: job.title,
        matchScore: (skillMatches.length / (job.requiredSkills.length + job.preferredSkills.length)) * 100,
        matchedSkills: skillMatches,
        missingSkills: job.requiredSkills.filter(required => 
          !skills.some(skill => 
            required.toLowerCase().includes(skill.toLowerCase()) ||
            skill.toLowerCase().includes(required.toLowerCase())
          )
        )
      })
    }
  })
  
  return matches.sort((a, b) => b.matchScore - a.matchScore)
}

export function getIndustryInsights(industry) {
  return INDUSTRY_INSIGHTS[industry] || null
}

export function getCareerPath(jobTitle) {
  const normalizedTitle = jobTitle.toLowerCase().replace(/\s+/g, '-')
  return CAREER_PATHS[normalizedTitle] || null
}
