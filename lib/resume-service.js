// Resume service for API calls
class ResumeService {
  constructor() {
    this.baseURL = '/api/resumes'
  }

  // Get auth token from localStorage
  getAuthHeaders() {
    const token = localStorage.getItem('authToken')
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    }
  }

  // Get all resumes for the current user
  async getResumes() {
    try {
      const response = await fetch(this.baseURL, {
        method: 'GET',
        headers: this.getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch resumes')
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching resumes:', error)
      throw error
    }
  }

  // Get a specific resume by ID
  async getResume(id) {
    try {
      const response = await fetch(`${this.baseURL}/${id}`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to fetch resume')
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching resume:', error)
      throw error
    }
  }

  // Create a new resume
  async createResume(resumeData) {
    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(resumeData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create resume')
      }

      return await response.json()
    } catch (error) {
      console.error('Error creating resume:', error)
      throw error
    }
  }

  // Update an existing resume
  async updateResume(id, resumeData) {
    try {
      const response = await fetch(`${this.baseURL}/${id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(resumeData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update resume')
      }

      return await response.json()
    } catch (error) {
      console.error('Error updating resume:', error)
      throw error
    }
  }

  // Delete a resume
  async deleteResume(id) {
    try {
      const response = await fetch(`${this.baseURL}/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete resume')
      }

      return await response.json()
    } catch (error) {
      console.error('Error deleting resume:', error)
      throw error
    }
  }

  // Get user's default resume
  async getDefaultResume() {
    try {
      const response = await fetch(`${this.baseURL}/default`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      })

      if (!response.ok) {
        if (response.status === 404) {
          return null // No default resume found
        }
        throw new Error('Failed to fetch default resume')
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching default resume:', error)
      throw error
    }
  }

  // Set a resume as default
  async setDefaultResume(resumeId) {
    try {
      const response = await fetch(`${this.baseURL}/default`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ resumeId })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to set default resume')
      }

      return await response.json()
    } catch (error) {
      console.error('Error setting default resume:', error)
      throw error
    }
  }

  // Save resume data (create or update)
  async saveResume(resumeData, resumeId = null) {
    if (resumeId) {
      return this.updateResume(resumeId, resumeData)
    } else {
      return this.createResume(resumeData)
    }
  }

  // Auto-save resume data
  async autoSave(resumeData, resumeId = null) {
    try {
      // Add auto-save flag to prevent unnecessary notifications
      const data = { ...resumeData, _autoSave: true }
      return await this.saveResume(data, resumeId)
    } catch (error) {
      console.warn('Auto-save failed:', error)
      // Don't throw error for auto-save failures
      return null
    }
  }
}

// Create and export a singleton instance
export const resumeService = new ResumeService()
export default resumeService
