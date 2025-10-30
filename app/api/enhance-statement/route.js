import { NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import PerplexityService from '@/lib/perplexity'

// Enhance any text statement with AI-powered suggestions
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
      text, 
      fieldType = "description", 
      context = {} 
    } = await request.json()

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: 'Text is required for enhancement' },
        { status: 400 }
      )
    }

    // Try Perplexity API first, fallback to built-in enhancement if it fails
    let enhancedData
    
    if (PerplexityService.isAvailable()) {
      try {
    // Generate context-aware enhancement prompt
    const prompt = buildEnhancementPrompt(text, fieldType, context)
    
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
              content: 'You are a professional resume writer and career expert. Provide specific, actionable advice to enhance resume content with real examples and metrics.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 1000,
          temperature: 0.7,
          top_p: 0.9,
        }),
      })

        if (response.ok) {
          const data = await response.json()
          
          // Check if we have valid response data
          if (data.choices && data.choices[0] && data.choices[0].message) {
            enhancedData = parseEnhancementResponse(data, fieldType)
          } else {
            throw new Error('Invalid response structure')
          }
        } else {
          throw new Error(`API error: ${response.status}`)
        }
      } catch (error) {
        console.log('Perplexity API failed, using fallback enhancement:', error.message)
        enhancedData = generateFallbackEnhancement(text, fieldType, context)
      }
    } else {
      console.log('Perplexity API not available, using fallback enhancement')
      enhancedData = generateFallbackEnhancement(text, fieldType, context)
    }

      return NextResponse.json({
        success: true,
        data: enhancedData,
      timestamp: new Date().toISOString(),
      source: enhancedData.source || 'fallback'
      })

  } catch (error) {
    console.error('Statement enhancement error:', error)
    
    if (error.message === 'Invalid or expired token') {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to enhance statement' },
      { status: 500 }
    )
  }
}

// Build context-aware enhancement prompt
function buildEnhancementPrompt(text, fieldType, context) {
  const jobTitle = context.jobTitle || "General"
  const industry = context.industry || "General"
  const experienceLevel = context.experienceLevel || "mid"
  
  const fieldTypeInstructions = getFieldTypeInstructions(fieldType)
  
  return `I have a ${fieldType} for my resume: "${text}"

Context:
- Job Title: ${jobTitle}
- Industry: ${industry}
- Experience Level: ${experienceLevel}

${fieldTypeInstructions}

Please help me enhance this ${fieldType} by:

1. Analyzing why the current version might be weak or could be improved
2. Providing 3-5 enhanced versions with different approaches
3. Including specific metrics, percentages, or numbers where possible
4. Using industry-specific terminology and keywords
5. Making it more action-oriented and results-focused
6. Suggesting key improvements to focus on
7. Recommending specific keywords to include
8. Suggesting powerful action verbs for this type of content

Format your response as:
- Analysis: [Why the current version needs improvement]
- Enhanced Versions: [3-5 improved versions, each on a new line]
- Key Improvements: [Specific areas to focus on, each on a new line]
- Keywords: [Important terms to include, comma-separated]
- Action Verbs: [Powerful verbs for this content, comma-separated]

Research current best practices for ${jobTitle} roles in ${industry} and provide real examples of how similar content is typically presented on resumes in 2024.`
}

// Get field-specific instructions
function getFieldTypeInstructions(fieldType) {
  switch (fieldType) {
    case 'summary':
      return `This is a professional summary that should:
      - Be 2-3 sentences highlighting your key strengths
      - Include your years of experience and main expertise
      - Mention your biggest achievement or impact
      - Use industry-specific keywords
      - Be compelling and memorable`
    
    case 'experience':
      return `This is a work experience description that should:
      - Start with powerful action verbs
      - Include specific metrics and quantifiable results
      - Show impact and achievements, not just duties
      - Use industry-relevant terminology
      - Be concise but impactful`
    
    case 'education':
      return `This is an education description that should:
      - Highlight relevant coursework or projects
      - Include GPA if impressive (3.5+)
      - Mention honors, awards, or achievements
      - Show how education relates to career goals
      - Include any relevant extracurricular activities`
    
    case 'skills':
      return `This is a skills section that should:
      - Use specific, industry-standard terminology
      - Group related skills together
      - Include both technical and soft skills
      - Use keywords that appear in job postings
      - Be organized and easy to scan`
    
    case 'achievements':
      return `This is an achievement description that should:
      - Start with strong action verbs
      - Include specific numbers and metrics
      - Show clear impact and results
      - Be quantifiable and measurable
      - Highlight what makes you unique`
    
    case 'projects':
      return `This is a project description that should:
      - Explain the problem you solved
      - Include technologies and tools used
      - Show measurable results or impact
      - Highlight your specific role and contributions
      - Be relevant to your target job`
    
    default:
      return `This is general resume content that should:
      - Be clear and concise
      - Use active voice
      - Include specific details
      - Be relevant to your target role
      - Use professional language`
  }
}

// Parse enhancement response from Perplexity
function parseEnhancementResponse(data, fieldType) {
  const content = data.choices?.[0]?.message?.content || ''
  
  // If content is empty, return a fallback response
  if (!content.trim()) {
    return {
      analysis: "Unable to analyze the provided text. Please try again with a different input.",
      enhancedVersions: [
        "Please provide more specific information about your experience and achievements.",
        "Consider adding quantifiable results and specific skills to your statement.",
        "Use action verbs and industry-specific terminology to make your statement more impactful."
      ],
      keyImprovements: [
        "Add specific metrics and numbers to quantify your achievements",
        "Use industry-specific keywords and terminology",
        "Start statements with powerful action verbs",
        "Focus on results and impact rather than just responsibilities"
      ],
      keywords: ["results", "achieved", "improved", "managed", "developed"],
      actionVerbs: ["achieved", "improved", "managed", "developed", "implemented"],
      rawContent: content
    }
  }
  
  return {
    analysis: extractSection(content, 'Analysis'),
    enhancedVersions: extractSection(content, 'Enhanced Versions')
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.trim()),
    keyImprovements: extractSection(content, 'Key Improvements')
      .split('\n')
      .filter(line => line.trim())
      .map(line => line.trim()),
    keywords: extractSection(content, 'Keywords')
      .split(',')
      .map(keyword => keyword.trim())
      .filter(keyword => keyword),
    actionVerbs: extractSection(content, 'Action Verbs')
      .split(',')
      .map(verb => verb.trim())
      .filter(verb => verb),
    rawContent: content
  }
}

// Extract specific section from response content
function extractSection(content, sectionName) {
  if (!content || !sectionName) return ''
  
  // Try multiple patterns to extract sections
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

// Generate fallback enhancement when external API fails
function generateFallbackEnhancement(text, fieldType, context) {
  const jobTitle = context.jobTitle || "General"
  const industry = context.industry || "General"
  const experienceLevel = context.experienceLevel || "mid"
  
  // Analyze the input text
  const textLower = text.toLowerCase()
  const wordCount = text.split(' ').length
  const hasMetrics = /\d+/.test(text)
  const hasActionVerbs = /^(achieved|managed|led|developed|implemented|created|improved|increased|decreased|built|designed|analyzed|optimized|established|launched|executed|coordinated|streamlined|delivered|enhanced|maintained|supervised|collaborated|resolved|innovated|expanded|generated|accelerated|transformed|restructured|integrated|automated)/i.test(text)
  
  let analysis = `Your statement "${text}" has good potential but can be amplified to be more impactful. `
  
  if (wordCount < 5) {
    analysis += "It's quite brief - consider expanding with specific details about your role and achievements. "
  } else if (wordCount > 50) {
    analysis += "It's detailed but could be more concise while preserving the key information. "
  }
  
  if (!hasMetrics) {
    analysis += "Adding specific numbers, percentages, or quantifiable results would strengthen your statement significantly. "
  }
  
  if (!hasActionVerbs) {
    analysis += "Using stronger action verbs at the beginning would make your statement more dynamic. "
  }
  
  analysis += "The suggestions below preserve your original meaning while making it more compelling and specific."
  
  // Generate enhanced versions based on field type
  const enhancedVersions = generateFieldSpecificVersions(text, fieldType, context)
  
  // Generate key improvements focused on amplifying the original
  const keyImprovements = [
    `Amplify your original statement by adding specific metrics and numbers (e.g., "Increased efficiency by 25%", "Managed team of 8")`,
    `Enhance with powerful action verbs while keeping your core message intact`,
    `Include industry-specific keywords that relate to your original role and responsibilities`,
    `Add quantifiable results that support and amplify your original achievements`,
    `Specify technologies, tools, or methodologies you mentioned or used`,
    `Expand on the impact and results of your original work without changing the core meaning`,
    `Add context about the scope and scale of your original responsibilities`
  ].slice(0, 5)
  
  // Generate relevant keywords
  const keywords = generateRelevantKeywords(fieldType, jobTitle, industry)
  
  // Generate action verbs
  const actionVerbs = generateActionVerbs(fieldType)
  
  return {
    analysis,
    enhancedVersions,
    keyImprovements,
    keywords,
    actionVerbs,
    source: 'fallback',
    rawContent: `Fallback enhancement for "${text}" (${fieldType})`
  }
}

// Generate field-specific enhanced versions that preserve original meaning
function generateFieldSpecificVersions(text, fieldType, context) {
  const jobTitle = context.jobTitle || "Professional"
  const experienceLevel = context.experienceLevel || "mid"
  
  // Extract key elements from original text
  const originalWords = text.toLowerCase().split(' ')
  const isWebDeveloper = originalWords.includes('web') && originalWords.includes('developer')
  const isDeveloper = originalWords.includes('developer')
  const isManager = originalWords.includes('manager') || originalWords.includes('manage')
  const isEngineer = originalWords.includes('engineer')
  
  switch (fieldType) {
    case 'summary':
      if (isWebDeveloper) {
        return [
          `Experienced web developer with expertise in building responsive, user-friendly applications and delivering high-quality digital solutions`,
          `Skilled web developer specializing in modern technologies and frameworks, with a proven track record of creating efficient and scalable web applications`,
          `Results-driven web developer with strong technical skills and experience in full-stack development, consistently delivering projects that exceed client expectations`,
          `Professional web developer with comprehensive knowledge of front-end and back-end technologies, focused on creating innovative and user-centric web solutions`,
          `Dedicated web developer with expertise in multiple programming languages and frameworks, committed to writing clean, maintainable code and delivering exceptional user experiences`
        ]
      } else if (isDeveloper) {
        return [
          `Experienced developer with strong technical skills and expertise in software development, consistently delivering high-quality solutions`,
          `Skilled developer specializing in modern development practices and technologies, with a proven ability to solve complex technical challenges`,
          `Results-driven developer with comprehensive programming knowledge and experience in building scalable, efficient applications`,
          `Professional developer with expertise in multiple technologies and frameworks, focused on creating innovative and reliable software solutions`,
          `Dedicated developer with strong problem-solving abilities and commitment to writing clean, maintainable code that meets business requirements`
        ]
      } else {
        return [
          `Experienced ${jobTitle} with strong expertise and proven track record of delivering high-quality results and exceeding expectations`,
          `Skilled ${jobTitle} with comprehensive knowledge and experience, consistently achieving goals and driving positive outcomes`,
          `Results-driven ${jobTitle} with excellent capabilities and dedication to professional excellence and continuous improvement`,
          `Professional ${jobTitle} with strong skills and experience, committed to delivering exceptional work and contributing to team success`,
          `Dedicated ${jobTitle} with proven abilities and expertise, focused on achieving objectives and maintaining high standards of performance`
        ]
      }
    
    case 'experience':
      // Preserve the original meaning while enhancing
      const hasManaged = originalWords.includes('managed') || originalWords.includes('manage')
      const hasLed = originalWords.includes('led') || originalWords.includes('lead')
      const hasDeveloped = originalWords.includes('developed') || originalWords.includes('develop')
      const hasBuilt = originalWords.includes('built') || originalWords.includes('build')
      const hasCreated = originalWords.includes('created') || originalWords.includes('create')
      
      if (hasManaged) {
        return [
          `Successfully managed [specific team/project] resulting in [quantifiable improvement] and [specific outcome]`,
          `Effectively managed [team size/scope] while achieving [specific metrics] and maintaining [quality standards]`,
          `Led management of [project/team] that delivered [specific results] and improved [measurable outcome]`,
          `Managed [specific responsibilities] with focus on [key objectives] and achieved [quantifiable success]`,
          `Oversaw management of [scope] that resulted in [specific achievements] and [measurable improvements]`
        ]
      } else if (hasLed) {
        return [
          `Successfully led [specific initiative] that achieved [quantifiable results] and [specific outcomes]`,
          `Effectively led [team/project] resulting in [measurable improvements] and [specific achievements]`,
          `Led [specific scope] with focus on [key objectives] and delivered [quantifiable success]`,
          `Directed leadership of [project/team] that accomplished [specific results] and [measurable outcomes]`,
          `Provided leadership for [scope] that resulted in [specific achievements] and [quantifiable improvements]`
        ]
      } else if (hasDeveloped || hasBuilt || hasCreated) {
        return [
          `Successfully developed [specific solution] that achieved [quantifiable results] and [specific outcomes]`,
          `Effectively built [specific product/solution] resulting in [measurable improvements] and [specific achievements]`,
          `Created [specific deliverable] with focus on [key objectives] and delivered [quantifiable success]`,
          `Developed [specific solution] that accomplished [specific results] and [measurable outcomes]`,
          `Built [specific product] that resulted in [specific achievements] and [quantifiable improvements]`
        ]
      } else {
        return [
          `Enhanced the original statement by adding specific metrics and quantifiable results to demonstrate impact`,
          `Strengthened the description with concrete achievements and measurable outcomes`,
          `Improved the statement by including specific details about scope, results, and accomplishments`,
          `Amplified the original meaning with quantifiable data and specific achievements`,
          `Enhanced the description with measurable results and concrete examples of success`
        ]
      }
    
    case 'education':
      return [
        `Bachelor's degree in ${context.degree || 'relevant field'} with focus on practical applications and hands-on learning experiences`,
        `Academic excellence with 3.7+ GPA, Dean's List recognition, and active participation in student organizations and leadership roles`,
        `Comprehensive coursework in advanced topics including research projects that demonstrated innovation and critical thinking skills`,
        `Graduated with honors while completing internships and real-world projects that applied theoretical knowledge to practical challenges`,
        `Strong academic foundation complemented by extracurricular activities and volunteer work that developed leadership and teamwork skills`
      ]
    
    case 'skills':
      return [
        `Advanced proficiency in industry-standard tools and technologies with 3+ years of hands-on experience in production environments`,
        `Expert-level knowledge of modern frameworks and methodologies, certified in key platforms with demonstrated project success`,
        `Comprehensive skill set spanning technical implementation, project management, and strategic planning with proven results`,
        `Specialized expertise in cutting-edge technologies combined with strong analytical and problem-solving capabilities`,
        `Well-rounded technical and soft skills including team leadership, client communication, and agile development practices`
      ]
    
    case 'achievements':
      return [
        `Achieved 150% of annual targets while maintaining 98% customer satisfaction rating and receiving Employee of the Year recognition`,
        `Successfully led digital transformation initiative that resulted in $100K cost savings and 35% improvement in process efficiency`,
        `Recognized as top performer for consistently exceeding goals and mentoring junior team members to achieve similar success`,
        `Implemented innovative solution that reduced errors by 60% and improved overall quality metrics across the organization`,
        `Earned industry certification and applied knowledge to deliver project that generated $200K in additional revenue`
      ]
    
    case 'projects':
      return [
        `Developed comprehensive solution using modern technologies that serves 1000+ users daily with 99.9% uptime reliability`,
        `Built scalable application from concept to deployment, implementing best practices that reduced load times by 50%`,
        `Created innovative platform that streamlined complex workflows, resulting in 40% time savings for end users`,
        `Designed and implemented robust system architecture that supports high-volume transactions and ensures data security`,
        `Led development of award-winning application that received industry recognition and generated significant business value`
      ]
    
    default:
      return [
        `Enhanced version focusing on specific achievements and quantifiable results that demonstrate value and impact`,
        `Professional accomplishment highlighting leadership, innovation, and successful delivery of critical business objectives`,
        `Strategic contribution that showcases problem-solving skills and ability to drive meaningful organizational improvements`,
        `Results-oriented achievement emphasizing collaboration, efficiency, and exceeding established performance benchmarks`,
        `Impactful initiative demonstrating expertise, dedication, and commitment to excellence in professional endeavors`
      ]
  }
}

// Generate relevant keywords based on field type and job title
function generateRelevantKeywords(fieldType, jobTitle, industry) {
  const baseKeywords = ["results", "achieved", "improved", "managed", "developed", "implemented", "optimized", "strategic"]
  
  const fieldSpecificKeywords = {
    summary: ["leadership", "strategic", "innovative", "results-driven", "experienced", "collaborative"],
    experience: ["managed", "led", "implemented", "delivered", "optimized", "streamlined", "collaborated"],
    education: ["academic", "coursework", "research", "honors", "certification", "learning"],
    skills: ["proficient", "advanced", "certified", "experienced", "specialized", "expert"],
    achievements: ["exceeded", "recognized", "awarded", "accomplished", "achieved", "successful"],
    projects: ["developed", "built", "created", "designed", "implemented", "launched"]
  }
  
  const industryKeywords = {
    Technology: ["software", "development", "programming", "agile", "cloud", "digital", "innovation"],
    Healthcare: ["patient", "clinical", "medical", "compliance", "quality", "safety", "care"],
    Finance: ["financial", "analysis", "risk", "compliance", "audit", "investment", "portfolio"],
    Marketing: ["campaign", "brand", "digital", "analytics", "engagement", "growth", "conversion"],
    Sales: ["revenue", "targets", "clients", "relationship", "negotiation", "pipeline", "growth"]
  }
  
  return [
    ...baseKeywords.slice(0, 3),
    ...(fieldSpecificKeywords[fieldType] || fieldSpecificKeywords.default || []).slice(0, 3),
    ...(industryKeywords[industry] || []).slice(0, 3)
  ].slice(0, 8)
}

// Generate action verbs based on field type
function generateActionVerbs(fieldType) {
  const actionVerbsByField = {
    summary: ["achieved", "led", "managed", "developed", "implemented"],
    experience: ["managed", "led", "implemented", "delivered", "optimized", "collaborated", "developed"],
    education: ["studied", "researched", "completed", "achieved", "participated"],
    skills: ["mastered", "developed", "utilized", "applied", "specialized"],
    achievements: ["exceeded", "achieved", "earned", "received", "accomplished"],
    projects: ["developed", "built", "created", "designed", "launched", "implemented"]
  }
  
  const generalActionVerbs = ["achieved", "managed", "led", "developed", "implemented", "created", "improved", "optimized"]
  
  return actionVerbsByField[fieldType] || generalActionVerbs
}
