"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ArrowRight, Plus, Trash2, FileText, User, Briefcase, GraduationCap, Award, Sun, Moon, Home, Github, Linkedin, Mail, ExternalLink, Sparkles } from "lucide-react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { DynamicAIAnalysis, DynamicSkillSuggestions, DynamicCareerInsights, DynamicATSAnalyzer, DynamicCareerPivotAnalyzer, DynamicCompetitiveAnalysis } from "@/components/dynamic-components"
import { ImageUpload } from "@/components/image-upload"
import { InlineAIButton } from "@/components/ai-enhance-button"

export default function ResumeFormPage() {
  const { token, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const [currentSection, setCurrentSection] = useState("personal")
  const [darkMode, setDarkMode] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeNav, setActiveNav] = useState("")
  const [selectedTheme, setSelectedTheme] = useState("modern")
  const [resumeId, setResumeId] = useState(null)

  const [formData, setFormData] = useState({
    theme: "modern",
    personal: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      summary: "",
      photo: "",
    },
    experience: [
      {
        id: 1,
        jobTitle: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
      },
    ],
    education: [
      {
        id: 1,
        degree: "",
        school: "",
        location: "",
        graduationDate: "",
        gpa: "",
        description: "",
      },
    ],
    skills: [],
    projects: [
      {
        id: 1,
        title: "",
        description: "",
        technologies: [],
        link: "",
        github: ""
      }
    ],
  })

  const [newSkill, setNewSkill] = useState({ technical: "", soft: "", languages: "" })
  const [professionTitle, setProfessionTitle] = useState("")
  const [isLoadingSkills, setIsLoadingSkills] = useState(false)
  const [suggestedSkills, setSuggestedSkills] = useState([])
  const [newTech, setNewTech] = useState("")

  // Helper function to determine experience level
  const getExperienceLevel = (experience) => {
    if (!experience || experience.length === 0) return 'entry'
    
    const totalYears = experience.reduce((years, exp) => {
      if (exp.startDate && exp.endDate) {
        const start = new Date(exp.startDate)
        const end = exp.endDate === 'Present' ? new Date() : new Date(exp.endDate)
        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
        return years + (months / 12)
      }
      return years
    }, 0)
    
    if (totalYears < 2) return 'entry'
    if (totalYears < 5) return 'mid'
    return 'senior'
  }

  const sections = [
    { id: "personal", name: "Personal Info", icon: User },
    { id: "skills", name: "Skills", icon: Award },
    { id: "education", name: "Education", icon: GraduationCap },
    { id: "projects", name: "Projects", icon: FileText },
    { id: "experience", name: "Experience", icon: Briefcase },
    { id: "analysis", name: "AI Analysis", icon: Sparkles },
  ]

  useEffect(() => {
    setMounted(true)
    // Check system preference for dark mode
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true)
    }

    // Load persisted state (page memory)
    try {
      const savedData = localStorage.getItem("resumeData")
      const savedSection = localStorage.getItem("builderCurrentSection")
      const savedTheme = localStorage.getItem("builderSelectedTheme")
      const savedResumeId = localStorage.getItem("builderResumeId")

      if (savedData) {
        setFormData(JSON.parse(savedData))
      }
      if (savedSection) {
        setCurrentSection(savedSection)
      }
      if (savedTheme) {
        setSelectedTheme(savedTheme)
      }
      if (savedResumeId) {
        setResumeId(savedResumeId)
      }
    } catch (_) {
      // ignore localStorage parse errors
    }

    // Get selected theme from URL params (overrides saved theme if present in URL)
    const urlParams = new URLSearchParams(window.location.search)
    const themeFromUrl = urlParams.get("theme")
    const theme = themeFromUrl || localStorage.getItem("builderSelectedTheme") || "modern"
    setSelectedTheme(theme)

    // Update form data with selected theme
    setFormData(prev => ({ ...prev, theme }))
  }, [])

  // On mount (and when token becomes available), try loading user's default resume from server
  useEffect(() => {
    const loadServerResume = async () => {
      if (!isAuthenticated || !token) return
      try {
        const res = await fetch('/api/resumes/default', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        if (res.ok) {
          const data = await res.json()
          if (data?.resume) {
            setResumeId(data.resume._id)
            localStorage.setItem("builderResumeId", data.resume._id)
            // Merge server data with current theme/section preferences
            const merged = { ...formData, ...data.resume, theme: data.resume.theme || selectedTheme }
            setFormData(merged)
          }
        }
      } catch (_) {
        // ignore fetch errors; local state still works
      }
    }
    loadServerResume()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token])

  // Auto-save form data to localStorage (debounced) so navigating away doesn't lose state
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem("resumeData", JSON.stringify(formData))
      } catch (_) {}
    }, 300)
    return () => clearTimeout(t)
  }, [formData])

  // Debounced server-side autosave per user
  useEffect(() => {
    if (!isAuthenticated || !token) return
    // Only attempt server save when minimal required fields are present
    const hasRequiredPersonal = !!(formData.personal?.firstName && formData.personal?.lastName && formData.personal?.email)
    if (!hasRequiredPersonal) return

    const controller = new AbortController()
    const t = setTimeout(async () => {
      try {
        const payload = { ...formData, theme: selectedTheme }
        if (resumeId) {
          const res = await fetch(`/api/resumes/${resumeId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          })
          if (!res.ok) {
            // swallow errors silently; local autosave still protects user
          }
        } else {
          const res = await fetch('/api/resumes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          })
          if (res.ok) {
            const data = await res.json()
            if (data?.resume?._id) {
              setResumeId(data.resume._id)
              localStorage.setItem("builderResumeId", data.resume._id)
            }
          }
        }
      } catch (_) {
        // ignore network errors for autosave
      }
    }, 600)
    return () => {
      clearTimeout(t)
      controller.abort()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, selectedTheme, isAuthenticated, token])

  // Persist current section and theme selections
  useEffect(() => {
    try {
      localStorage.setItem("builderCurrentSection", currentSection)
    } catch (_) {}
  }, [currentSection])

  useEffect(() => {
    try {
      localStorage.setItem("builderSelectedTheme", selectedTheme)
    } catch (_) {}
  }, [selectedTheme])

  useEffect(() => {
    if (mounted) {
      if (darkMode) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }, [darkMode, mounted])

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  const updatePersonalInfo = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }))
  }

  const addExperience = () => {
    const newId = Math.max(...formData.experience.map((exp) => exp.id), 0) + 1
    setFormData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: newId,
          jobTitle: "",
          company: "",
          location: "",
          startDate: "",
          endDate: "",
          current: false,
          description: "",
        },
      ],
    }))
  }

  const updateExperience = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => (exp.id === id ? { ...exp, [field]: value } : exp)),
    }))
  }

  const removeExperience = (id) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }))
  }

  const addEducation = () => {
    const newId = Math.max(...formData.education.map((edu) => edu.id), 0) + 1
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: newId,
          degree: "",
          school: "",
          location: "",
          graduationDate: "",
          gpa: "",
          description: "",
        },
      ],
    }))
  }

  const updateEducation = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.map((edu) => (edu.id === id ? { ...edu, [field]: value } : edu)),
    }))
  }

  const removeEducation = (id) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }))
  }

  const addProject = () => {
    const newId = Math.max(...formData.projects.map((proj) => proj.id), 0) + 1
    setFormData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: newId,
          title: "",
          description: "",
          technologies: [],
          link: "",
          github: ""
        },
      ],
    }))
  }

  const updateProject = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) => (proj.id === id ? { ...proj, [field]: value } : proj)),
    }))
  }

  const removeProject = (id) => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== id),
    }))
  }

  const addTechnology = (projectId, tech) => {
    if (tech.trim()) {
      setFormData((prev) => ({
        ...prev,
        projects: prev.projects.map((proj) => 
          proj.id === projectId 
            ? { ...proj, technologies: [...proj.technologies, tech.trim()] }
            : proj
        ),
      }))
    }
  }

  const removeTechnology = (projectId, index) => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) => 
        proj.id === projectId 
          ? { ...proj, technologies: proj.technologies.filter((_, i) => i !== index) }
          : proj
      ),
    }))
  }

  const addSkill = (skill) => {
    if (skill.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skill.trim()],
      }))
    }
  }

  const removeSkill = (index) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }))
  }

  const getSkillsForProfession = async (title) => {
    if (!title.trim()) {
      setSuggestedSkills([])
      return
    }

    setIsLoadingSkills(true)
    try {
      const response = await fetch('/api/analyze-job-title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobTitle: title,
          industry: formData.personal?.industry || "Technology",
          experienceLevel: getExperienceLevel(formData.experience),
          location: formData.personal?.location || "Global"
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const allSkills = [
          ...data.data.coreSkills.technical,
          ...data.data.coreSkills.soft,
          ...data.data.coreSkills.industrySpecific,
          ...data.data.coreSkills.emerging
        ]
        setSuggestedSkills(allSkills.slice(0, 20)) // Limit to 20 skills
      } else {
        console.error('Failed to get skills for profession')
        setSuggestedSkills([])
      }
    } catch (error) {
      console.error('Error getting skills for profession:', error)
      setSuggestedSkills([])
    } finally {
      setIsLoadingSkills(false)
    }
  }

  const addSuggestedSkill = (skill) => {
    if (!formData.skills.includes(skill)) {
      addSkill(skill)
    }
  }

  const addAllSuggestedSkills = () => {
    const newSkills = suggestedSkills.filter(skill => !formData.skills.includes(skill))
    if (newSkills.length > 0) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, ...newSkills],
      }))
    }
  }

  const handleContinue = () => {
    // Navigate to preview page with form data and theme
    localStorage.setItem("resumeData", JSON.stringify(formData))
    window.location.href = `/builder/preview?theme=${selectedTheme}`
  }

  const handleSaveDraft = async () => {
    try {
      localStorage.setItem("resumeData", JSON.stringify(formData))
      if (isAuthenticated && token) {
        const payload = { ...formData, theme: selectedTheme, status: 'draft' }
        if (resumeId) {
          await fetch(`/api/resumes/${resumeId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
          })
        } else {
          const res = await fetch('/api/resumes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
          })
          if (res.ok) {
            const data = await res.json()
            if (data?.resume?._id) {
              setResumeId(data.resume._id)
              localStorage.setItem("builderResumeId", data.resume._id)
            }
          }
        }
      }
      toast({ title: 'Saved to drafts', description: 'Your progress has been saved.' })
    } catch (e) {
      toast({ title: 'Save failed', description: 'Could not save draft. Still saved locally.', variant: 'destructive' })
    }
  }

  const renderPersonalSection = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="firstName">First Name *</Label>
          <Input
            id="firstName"
            value={formData.personal.firstName}
            onChange={(e) => updatePersonalInfo("firstName", e.target.value)}
            placeholder="John"
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <Label htmlFor="lastName">Last Name *</Label>
          <Input
            id="lastName"
            value={formData.personal.lastName}
            onChange={(e) => updatePersonalInfo("lastName", e.target.value)}
            placeholder="Doe"
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.personal.email}
            onChange={(e) => updatePersonalInfo("email", e.target.value)}
            placeholder="john.doe@email.com"
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            value={formData.personal.phone}
            onChange={(e) => updatePersonalInfo("phone", e.target.value)}
            placeholder="+1 (555) 123-4567"
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            value={formData.personal.location}
            onChange={(e) => updatePersonalInfo("location", e.target.value)}
            placeholder="New York, NY"
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            value={formData.personal.website}
            onChange={(e) => updatePersonalInfo("website", e.target.value)}
            placeholder="https://johndoe.com"
            className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="linkedin">LinkedIn Profile</Label>
        <Input
          id="linkedin"
          value={formData.personal.linkedin}
          onChange={(e) => updatePersonalInfo("linkedin", e.target.value)}
          placeholder="https://linkedin.com/in/johndoe"
          className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Image Upload for Creative Designer Template */}
      <div>
        <ImageUpload
          value={formData.personal.photo}
          onChange={(photo) => updatePersonalInfo("photo", photo)}
          onRemove={() => updatePersonalInfo("photo", "")}
          placeholder="Upload your professional photo"
          className="w-full"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label htmlFor="summary">Professional Summary</Label>
          <InlineAIButton
            text={formData.personal.summary}
            fieldType="summary"
            context={{
              jobTitle: formData.personal.jobTitle || "General",
              industry: formData.personal.industry || "General",
              experienceLevel: getExperienceLevel(formData.experience)
            }}
            onEnhance={(enhancedText) => updatePersonalInfo("summary", enhancedText)}
            placeholder="Write a brief summary of your professional background and key achievements..."
          />
        </div>
        <Textarea
          id="summary"
          value={formData.personal.summary}
          onChange={(e) => updatePersonalInfo("summary", e.target.value)}
          placeholder="Write a brief summary of your professional background and key achievements..."
          rows={4}
          className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  )

  const renderExperienceSection = () => (
    <div className="space-y-6">
      {formData.experience.map((exp, index) => (
        <Card key={exp.id} className="border-border transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Experience {index + 1}</CardTitle>
            {formData.experience.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeExperience(exp.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Job Title *</Label>
                <Input
                  value={exp.jobTitle}
                  onChange={(e) => updateExperience(exp.id, "jobTitle", e.target.value)}
                  placeholder="Software Engineer"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>Company *</Label>
                <Input
                  value={exp.company}
                  onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                  placeholder="Tech Company Inc."
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>Location</Label>
                <Input
                  value={exp.location}
                  onChange={(e) => updateExperience(exp.id, "location", e.target.value)}
                  placeholder="San Francisco, CA"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>Start Date *</Label>
                <Input
                  type="month"
                  value={exp.startDate}
                  onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>End Date</Label>
                <Input
                  type="month"
                  value={exp.endDate}
                  onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                  disabled={exp.current}
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex items-center mt-2">
                  <input
                    type="checkbox"
                    id={`current-${exp.id}`}
                    checked={exp.current}
                    onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                    className="mr-2 rounded focus:ring-blue-500"
                  />
                  <Label htmlFor={`current-${exp.id}`} className="text-sm">
                    Currently working here
                  </Label>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Job Description</Label>
                <InlineAIButton
                  text={exp.description}
                  fieldType="experience"
                  context={{
                    jobTitle: exp.jobTitle || "General",
                    company: exp.company || "General",
                    industry: formData.personal.industry || "General",
                    experienceLevel: getExperienceLevel(formData.experience)
                  }}
                  onEnhance={(enhancedText) => updateExperience(exp.id, "description", enhancedText)}
                  placeholder="Describe your responsibilities and achievements..."
                />
              </div>
              <Textarea
                value={exp.description}
                onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                placeholder="Describe your responsibilities and achievements..."
                rows={3}
                className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>
      ))}

      <Button onClick={addExperience} variant="outline" className="w-full bg-transparent transition-all duration-300 hover:bg-blue-500/10 border-blue-500/30 text-blue-500 hover:text-blue-600">
        <Plus className="h-4 w-4 mr-2" />
        Add Another Experience
      </Button>
    </div>
  )

  const renderEducationSection = () => (
    <div className="space-y-6">
      {formData.education.map((edu, index) => (
        <Card key={edu.id} className="border-border transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Education {index + 1}</CardTitle>
            {formData.education.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeEducation(edu.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Degree *</Label>
                <Input
                  value={edu.degree}
                  onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                  placeholder="Bachelor of Science in Computer Science"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>School *</Label>
                <Input
                  value={edu.school}
                  onChange={(e) => updateEducation(edu.id, "school", e.target.value)}
                  placeholder="University of Technology"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>Location</Label>
                <Input
                  value={edu.location}
                  onChange={(e) => updateEducation(edu.id, "location", e.target.value)}
                  placeholder="Boston, MA"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>Graduation Date</Label>
                <Input
                  type="month"
                  value={edu.graduationDate}
                  onChange={(e) => updateEducation(edu.id, "graduationDate", e.target.value)}
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>GPA (Optional)</Label>
                <Input
                  value={edu.gpa}
                  onChange={(e) => updateEducation(edu.id, "gpa", e.target.value)}
                  placeholder="3.8"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Additional Details</Label>
                <InlineAIButton
                  text={edu.description}
                  fieldType="education"
                  context={{
                    degree: edu.degree || "General",
                    school: edu.school || "General",
                    industry: formData.personal.industry || "General",
                    experienceLevel: getExperienceLevel(formData.experience)
                  }}
                  onEnhance={(enhancedText) => updateEducation(edu.id, "description", enhancedText)}
                  placeholder="Relevant coursework, honors, activities..."
                />
              </div>
              <Textarea
                value={edu.description}
                onChange={(e) => updateEducation(edu.id, "description", e.target.value)}
                placeholder="Relevant coursework, honors, activities..."
                rows={2}
                className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>
      ))}

      <Button onClick={addEducation} variant="outline" className="w-full bg-transparent transition-all duration-300 hover:bg-blue-500/10 border-blue-500/30 text-blue-500 hover:text-blue-600">
        <Plus className="h-4 w-4 mr-2" />
        Add Another Education
      </Button>
    </div>
  )

  const renderSkillsSection = () => (
    <div className="space-y-6">
      {/* Profession Title Input */}
      <Card className="border-border transition-all duration-300 hover:shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-500" />
            AI-Powered Skill Suggestions
          </CardTitle>
          <CardDescription>Enter your profession title to get AI-suggested skills</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Input
              value={professionTitle}
              onChange={(e) => {
                setProfessionTitle(e.target.value)
                // Debounce the API call
                clearTimeout(window.skillSearchTimeout)
                window.skillSearchTimeout = setTimeout(() => {
                  getSkillsForProfession(e.target.value)
                }, 500)
              }}
              placeholder="e.g., Frontend Developer, Data Scientist, Product Manager"
              className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
            />
            <Button
              onClick={() => getSkillsForProfession(professionTitle)}
              disabled={isLoadingSkills || !professionTitle.trim()}
              className="transition-all duration-300 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              {isLoadingSkills ? "Loading..." : "Get Skills"}
            </Button>
          </div>

          {/* Suggested Skills */}
          {suggestedSkills.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-foreground">
                  Suggested Skills ({suggestedSkills.length})
                </h4>
                <Button
                  onClick={addAllSuggestedSkills}
                  size="sm"
                  variant="outline"
                  className="text-xs"
                >
                  Add All
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedSkills.map((skill, index) => (
                  <Badge 
                    key={index} 
                    variant="outline" 
                    className="cursor-pointer hover:bg-blue-500 hover:text-white transition-all duration-200"
                    onClick={() => addSuggestedSkill(skill)}
                  >
                    + {skill}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Click on any skill to add it to your resume
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manual Skill Input */}
      <Card className="border-border transition-all duration-300 hover:shadow-md">
        <CardHeader>
          <CardTitle>Manual Skill Entry</CardTitle>
          <CardDescription>Add your technical and soft skills manually</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Input
              value={newSkill.technical}
              onChange={(e) => setNewSkill((prev) => ({ ...prev, technical: e.target.value }))}
              placeholder="e.g., JavaScript, React, Python, Leadership, Communication"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  addSkill(newSkill.technical)
                  setNewSkill((prev) => ({ ...prev, technical: "" }))
                }
              }}
              className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
            />
            <Button
              onClick={() => {
                addSkill(newSkill.technical)
                setNewSkill((prev) => ({ ...prev, technical: "" }))
              }}
              className="transition-all duration-300 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.skills.map((skill, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1 transition-all duration-300 hover:bg-blue-500/20 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                {skill}
                <button onClick={() => removeSkill(index)} className="ml-1 hover:text-destructive transition-colors">
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderAnalysisSection = () => (
    <div className="space-y-6">
      <DynamicAIAnalysis resumeData={formData} />
      <DynamicATSAnalyzer resumeData={formData} />
      <DynamicCareerPivotAnalyzer resumeData={formData} />
      <DynamicCompetitiveAnalysis resumeData={formData} />
      <DynamicSkillSuggestions resumeData={formData} onSkillsUpdate={(skills) => setFormData(prev => ({ ...prev, skills }))} />
      <DynamicCareerInsights resumeData={formData} />
    </div>
  )

  const renderProjectsSection = () => (
    <div className="space-y-6">
      {formData.projects.map((project, index) => (
        <Card key={project.id} className="border-border transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Project {index + 1}</CardTitle>
            {formData.projects.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeProject(project.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Project Title *</Label>
              <Input
                value={project.title}
                onChange={(e) => updateProject(project.id, "title", e.target.value)}
                placeholder="E-Commerce Platform"
                className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Project Description</Label>
                <InlineAIButton
                  text={project.description}
                  fieldType="projects"
                  context={{
                    projectTitle: project.title || "General",
                    technologies: project.technologies || [],
                    industry: formData.personal.industry || "General",
                    experienceLevel: getExperienceLevel(formData.experience)
                  }}
                  onEnhance={(enhancedText) => updateProject(project.id, "description", enhancedText)}
                  placeholder="Describe your project, your role, and key achievements..."
                />
              </div>
              <Textarea
                value={project.description}
                onChange={(e) => updateProject(project.id, "description", e.target.value)}
                placeholder="Describe your project, your role, and key achievements..."
                rows={3}
                className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <Label>Technologies Used</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  placeholder="e.g., React, Node.js, MongoDB"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      addTechnology(project.id, newTech)
                      setNewTech("")
                    }
                  }}
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
                <Button
                  onClick={() => {
                    addTechnology(project.id, newTech)
                    setNewTech("")
                  }}
                  className="transition-all duration-300 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, techIndex) => (
                  <Badge key={techIndex} variant="secondary" className="flex items-center gap-1 transition-all duration-300 hover:bg-blue-500/20 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                    {tech}
                    <button onClick={() => removeTechnology(project.id, techIndex)} className="ml-1 hover:text-destructive transition-colors">
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Project Link</Label>
                <Input
                  value={project.link}
                  onChange={(e) => updateProject(project.id, "link", e.target.value)}
                  placeholder="https://project-demo.com"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <Label>GitHub Repository</Label>
                <Input
                  value={project.github}
                  onChange={(e) => updateProject(project.id, "github", e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <Button onClick={addProject} variant="outline" className="w-full bg-transparent transition-all duration-300 hover:bg-blue-500/10 border-blue-500/30 text-blue-500 hover:text-blue-600">
        <Plus className="h-4 w-4 mr-2" />
        Add Another Project
      </Button>
    </div>
  )

  const renderCurrentSection = () => {
    switch (currentSection) {
      case "personal":
        return renderPersonalSection()
      case "experience":
        return renderExperienceSection()
      case "education":
        return renderEducationSection()
      case "skills":
        return renderSkillsSection()
      case "projects":
        return renderProjectsSection()
      case "analysis":
        return renderAnalysisSection()
      default:
        return renderPersonalSection()
    }
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Navigation */}
      <Navigation showBackButton={true} backUrl="/builder" title="Build Resume" />

      {/* Progress Steps */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-[64px] z-40 transition-all duration-300">
        <div className="container mx-auto px-4 py-3 flex items-center justify-center">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs transition-all duration-300">
                1
              </div>
              <span>Choose Template</span>
            </div>
            <div className="w-8 h-px bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300">
                2
              </div>
              <span>Fill Details</span>
            </div>
            <div className="w-8 h-px bg-border"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs transition-all duration-300">
                3
              </div>
              <span>Preview</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="border-border sticky top-32 transition-all duration-300 hover:shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Resume Sections</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {sections.map((section) => {
                  const Icon = section.icon
                  return (
                    <Button
                      key={section.id}
                      variant={currentSection === section.id ? "default" : "ghost"}
                      className={`w-full justify-start transition-all duration-300 ${currentSection === section.id ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' : ''}`}
                      onClick={() => setCurrentSection(section.id)}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {section.name}
                    </Button>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          {/* Main Form Content */}
          <div className="lg:col-span-3">
            <Card className="border-border transition-all duration-300 hover:shadow-md">
              <CardHeader>
                <CardTitle className="text-2xl">{sections.find((s) => s.id === currentSection)?.name}</CardTitle>
                <CardDescription>
                  {currentSection === "personal" && "Enter your basic contact information and professional summary"}
                  {currentSection === "experience" && "Add your work experience and achievements"}
                  {currentSection === "education" && "Include your educational background"}
                  {currentSection === "skills" && "List your technical and soft skills"}
                  {currentSection === "projects" && "Add your projects and their details"}
                  {currentSection === "analysis" && "Get AI-powered analysis, job matches, and career insights"}
                </CardDescription>
              </CardHeader>
              <CardContent>{renderCurrentSection()}</CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => {
                  const currentIndex = sections.findIndex((s) => s.id === currentSection)
                  if (currentIndex > 0) {
                    setCurrentSection(sections[currentIndex - 1].id)
                  }
                }}
                disabled={currentSection === "personal"}
                className="transition-all duration-300 hover:scale-105 border-blue-500/30 text-blue-500 hover:bg-blue-500/10"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={handleSaveDraft}
                  className="transition-all duration-300 hover:scale-105"
                >
                  Save to Drafts
                </Button>
              {currentSection === "analysis" ? (
                <Button onClick={handleContinue} size="lg" className="transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                  Continue to Preview
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    const currentIndex = sections.findIndex((s) => s.id === currentSection)
                    if (currentIndex < sections.length - 1) {
                      setCurrentSection(sections[currentIndex + 1].id)
                    }
                  }}
                  className="transition-all duration-300 hover:scale-105 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                >
                  Next Section
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 border-t border-border bg-card transition-colors duration-300">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} ResumeAI. All rights reserved.
        </div>
      </footer>
    </div>
  )
}