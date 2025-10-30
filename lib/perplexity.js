/**
 * Perplexity API Service
 * Provides real-time research capabilities for resume enhancement
 */

class PerplexityService {
  constructor() {
    this.apiKey = process.env.PERPLEXITY_API_KEY
    this.baseUrl = 'https://api.perplexity.ai/chat/completions'
    this.models = {
      sonar: 'sonar',
      sonarReasoning: 'sonar-reasoning',
      sonarDeepResearch: 'sonar-deep-research'
    }
  }

  /**
   * Research and enhance a weak resume point with real-time data
   * @param {string} weakPoint - The weak resume point to enhance
   * @param {string} jobTitle - The job title/role context
   * @param {string} industry - The industry context (optional)
   * @returns {Promise<Object>} - Enhanced suggestions with real data
   */
  async enhanceResumePoint(weakPoint, jobTitle, industry = '') {
    if (!this.apiKey) {
      throw new Error('Perplexity API key not configured')
    }

    const prompt = this.buildEnhancementPrompt(weakPoint, jobTitle, industry)
    
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'sonar',
          messages: [
            {
              role: 'system',
              content: 'You are a professional resume writer and career expert. Provide specific, actionable advice with real examples and metrics.'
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

      if (!response.ok) {
        throw new Error(`Perplexity API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      return this.parseEnhancementResponse(data)
    } catch (error) {
      console.error('Perplexity API error:', error)
      throw new Error('Failed to enhance resume point with real-time research')
    }
  }

  /**
   * Research industry trends and best practices
   * @param {string} jobTitle - The job title to research
   * @param {string} industry - The industry context
   * @returns {Promise<Object>} - Industry insights and trends
   */
  async researchIndustryTrends(jobTitle, industry) {
    if (!this.apiKey) {
      throw new Error('Perplexity API key not configured')
    }

    const prompt = `Research the latest trends, skills, and best practices for ${jobTitle} roles in ${industry} industry. Focus on:
    1. Most in-demand skills for 2024
    2. Key metrics and KPIs that matter
    3. Industry-specific terminology
    4. Recent developments and technologies
    5. Salary benchmarks and career progression paths

    Provide specific, actionable insights that would help someone in this role improve their resume.`

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'sonar',
          messages: [
            {
              role: 'system',
              content: 'You are a career research expert. Provide current, accurate information about job markets and industry trends.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 1200,
          temperature: 0.6,
          top_p: 0.9,
        }),
      })

      if (!response.ok) {
        throw new Error(`Perplexity API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      return this.parseTrendsResponse(data)
    } catch (error) {
      console.error('Perplexity API error:', error)
      throw new Error('Failed to research industry trends')
    }
  }

  /**
   * Build enhancement prompt for weak resume points
   */
  buildEnhancementPrompt(weakPoint, jobTitle, industry) {
    return `I have a weak resume point: "${weakPoint}"

    Context:
    - Job Title: ${jobTitle}
    - Industry: ${industry || 'General'}

    Please help me rewrite this point to be more impactful by:

    1. Finding specific, quantifiable achievements that would be relevant for this role
    2. Using industry-specific terminology and keywords
    3. Providing 3-5 alternative versions with different approaches
    4. Including specific metrics, percentages, or numbers where possible
    5. Making it more action-oriented and results-focused

    Research current best practices for ${jobTitle} roles and provide real examples of how similar achievements are typically presented on resumes in 2024.

    Format your response as:
    - Analysis: [Why the current point is weak]
    - Enhanced Versions: [3-5 improved versions]
    - Key Metrics: [Specific numbers/percentages to include]
    - Industry Keywords: [Important terms to use]
    - Action Verbs: [Powerful verbs for this role]`
  }

  /**
   * Parse enhancement response from Perplexity
   */
  parseEnhancementResponse(data) {
    const content = data.choices?.[0]?.message?.content || ''
    
    // If content is empty, return a fallback response
    if (!content.trim()) {
      return {
        analysis: "Unable to analyze the provided text. Please try again with a different input.",
        enhancedVersions: "Please provide more specific information about your experience and achievements.",
        keyMetrics: "Consider adding quantifiable results and specific skills to your statement.",
        industryKeywords: "results, achieved, improved, managed, developed",
        actionVerbs: "achieved, improved, managed, developed, implemented",
        rawContent: content
      }
    }
    
    return {
      analysis: this.extractSection(content, 'Analysis'),
      enhancedVersions: this.extractSection(content, 'Enhanced Versions'),
      keyMetrics: this.extractSection(content, 'Key Metrics'),
      industryKeywords: this.extractSection(content, 'Industry Keywords'),
      actionVerbs: this.extractSection(content, 'Action Verbs'),
      rawContent: content
    }
  }

  /**
   * Parse trends response from Perplexity
   */
  parseTrendsResponse(data) {
    const content = data.choices?.[0]?.message?.content || ''
    
    return {
      inDemandSkills: this.extractSection(content, 'Most in-demand skills'),
      keyMetrics: this.extractSection(content, 'Key metrics'),
      terminology: this.extractSection(content, 'Industry terminology'),
      developments: this.extractSection(content, 'Recent developments'),
      salaryInfo: this.extractSection(content, 'Salary benchmarks'),
      rawContent: content
    }
  }

  /**
   * Extract specific section from response content
   */
  extractSection(content, sectionName) {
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

  /**
   * Search for competitive analysis data
   * @param {string} query - The search query
   * @returns {Promise<string>} - Search results
   */
  async search(query) {
    if (!this.apiKey) {
      console.warn('Perplexity API key not configured, returning mock data')
      return `Mock search result for "${query}": Based on general industry knowledge and best practices, this query would typically return relevant professional insights and industry trends.`
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'sonar',
          messages: [
            {
              role: 'system',
              content: 'You are a professional research assistant. Provide comprehensive, accurate information based on web search results.'
            },
            {
              role: 'user',
              content: query
            }
          ],
          max_tokens: 2000,
          temperature: 0.3,
          top_p: 0.9,
        }),
      })

      if (!response.ok) {
        console.warn(`Perplexity API error: ${response.status} ${response.statusText}, returning mock data`)
        return `Mock search result for "${query}": Based on general industry knowledge and best practices, this query would typically return relevant professional insights and industry trends.`
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content || `Mock search result for "${query}": Based on general industry knowledge and best practices, this query would typically return relevant professional insights and industry trends.`
    } catch (error) {
      console.error('Perplexity search error:', error)
      return `Mock search result for "${query}": Based on general industry knowledge and best practices, this query would typically return relevant professional insights and industry trends.`
    }
  }

  /**
   * Generate AI response for competitive analysis
   * @param {string} prompt - The analysis prompt
   * @returns {Promise<string>} - AI response
   */
  async generateResponse(prompt) {
    if (!this.apiKey) {
      console.warn('Perplexity API key not configured, returning mock analysis')
      return `Mock analysis: Based on general industry knowledge and best practices, this analysis would provide comprehensive insights about professional profiles, skills, and competitive positioning. The analysis would include detailed recommendations for resume optimization and career development strategies.`
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'sonar',
          messages: [
            {
              role: 'system',
              content: 'You are a competitive analysis expert and career strategist. Provide detailed, actionable insights based on comprehensive research.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 3000,
          temperature: 0.4,
          top_p: 0.9,
        }),
      })

      if (!response.ok) {
        console.warn(`Perplexity API error: ${response.status} ${response.statusText}, returning mock analysis`)
        return `Mock analysis: Based on general industry knowledge and best practices, this analysis would provide comprehensive insights about professional profiles, skills, and competitive positioning. The analysis would include detailed recommendations for resume optimization and career development strategies.`
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content || `Mock analysis: Based on general industry knowledge and best practices, this analysis would provide comprehensive insights about professional profiles, skills, and competitive positioning. The analysis would include detailed recommendations for resume optimization and career development strategies.`
    } catch (error) {
      console.error('Perplexity generation error:', error)
      return `Mock analysis: Based on general industry knowledge and best practices, this analysis would provide comprehensive insights about professional profiles, skills, and competitive positioning. The analysis would include detailed recommendations for resume optimization and career development strategies.`
    }
  }

  /**
   * Test API connection and validate API key
   */
  async testConnection() {
    if (!this.apiKey) {
      return {
        success: false,
        error: 'API key not configured',
        configured: false
      }
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.models.sonar,
          messages: [
            {
              role: 'user',
              content: 'Hello, please respond with "API connection successful"'
            }
          ],
          max_tokens: 50,
          temperature: 0.1,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return {
          success: false,
          error: `API error: ${response.status} ${response.statusText}`,
          configured: true,
          details: errorData
        }
      }

      const data = await response.json()
      return {
        success: true,
        message: 'API connection successful',
        configured: true,
        model: this.models.sonar,
        response: data.choices?.[0]?.message?.content || 'No response content'
      }
    } catch (error) {
      return {
        success: false,
        error: error.message,
        configured: true
      }
    }
  }

  /**
   * Check if Perplexity API is available
   */
  isAvailable() {
    return !!this.apiKey && this.apiKey.trim().length > 0
  }
}

// Export both the service instance and the class for different use cases
export const PerplexityAPI = new PerplexityService()
export { PerplexityService }
export default PerplexityAPI
