"use client"
import { Mail, Phone, MapPin, Globe, Linkedin } from "lucide-react"

export function ResumePreview({ data, theme = "modern" }) {
  if (!data) return null

  const { personal, experience, education, skills } = data

  const formatDate = (dateString) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
  }

  const ModernTheme = () => (
    <div className="max-w-4xl mx-auto bg-white p-8 text-gray-900 font-sans">
      {/* Header */}
      <div className="border-b-2 border-gray-200 pb-6 mb-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {personal.firstName} {personal.lastName}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          {personal.email && (
            <div className="flex items-center gap-1">
              <Mail className="h-4 w-4" />
              {personal.email}
            </div>
          )}
          {personal.phone && (
            <div className="flex items-center gap-1">
              <Phone className="h-4 w-4" />
              {personal.phone}
            </div>
          )}
          {personal.location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {personal.location}
            </div>
          )}
          {personal.website && (
            <div className="flex items-center gap-1">
              <Globe className="h-4 w-4" />
              {personal.website}
            </div>
          )}
          {personal.linkedin && (
            <div className="flex items-center gap-1">
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </div>
          )}
        </div>
      </div>

      {/* Professional Summary */}
      {personal.summary && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Professional Summary</h2>
          <p className="text-gray-700 leading-relaxed">{personal.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">
            Professional Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp, index) => (
              <div key={index}>
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{exp.jobTitle}</h3>
                    <p className="text-gray-700 font-medium">{exp.company}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>
                      {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                    </p>
                    {exp.location && <p>{exp.location}</p>}
                  </div>
                </div>
                {exp.description && <p className="text-gray-700 text-sm leading-relaxed mt-2">{exp.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Education</h2>
          <div className="space-y-3">
            {education.map((edu, index) => (
              <div key={index}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{edu.degree}</h3>
                    <p className="text-gray-700">{edu.school}</p>
                    {edu.gpa && <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>}
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    {edu.graduationDate && <p>{formatDate(edu.graduationDate)}</p>}
                    {edu.location && <p>{edu.location}</p>}
                  </div>
                </div>
                {edu.description && <p className="text-gray-700 text-sm mt-1">{edu.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span key={index} className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  const CreativeTheme = () => (
    <div className="max-w-4xl mx-auto bg-gradient-to-br from-purple-50 to-indigo-100 p-8 text-gray-900 font-sans">
      {/* Header with Photo */}
      <div className="flex items-start gap-8 mb-8">
        {/* Profile Photo */}
        <div className="flex-shrink-0">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
            {personal.photo ? (
              <img
                src={personal.photo}
                alt={`${personal.firstName} ${personal.lastName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center">
                <span className="text-white text-2xl font-bold">
                  {personal.firstName?.[0]}{personal.lastName?.[0]}
                </span>
              </div>
            )}
          </div>
        </div>
        
        {/* Name and Contact */}
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {personal.firstName} {personal.lastName}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
            {personal.email && (
              <div className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {personal.email}
              </div>
            )}
            {personal.phone && (
              <div className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {personal.phone}
              </div>
            )}
            {personal.location && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {personal.location}
              </div>
            )}
            {personal.website && (
              <div className="flex items-center gap-1">
                <Globe className="h-4 w-4" />
                {personal.website}
              </div>
            )}
            {personal.linkedin && (
              <div className="flex items-center gap-1">
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      {personal.summary && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
            About Me
          </h2>
          <p className="text-gray-700 leading-relaxed text-lg">{personal.summary}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          {/* Experience */}
          {experience && experience.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
                Experience
              </h2>
              <div className="space-y-6">
                {experience.map((exp, index) => (
                  <div key={index} className="bg-white/50 rounded-lg p-4 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{exp.jobTitle}</h3>
                        <p className="text-purple-600 font-medium">{exp.company}</p>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <p>
                          {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                        </p>
                        {exp.location && <p>{exp.location}</p>}
                      </div>
                    </div>
                    {exp.description && <p className="text-gray-700 text-sm leading-relaxed">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education && education.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
                Education
              </h2>
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index} className="bg-white/50 rounded-lg p-4 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{edu.degree}</h3>
                        <p className="text-purple-600">{edu.school}</p>
                        {edu.gpa && <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>}
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        {edu.graduationDate && <p>{formatDate(edu.graduationDate)}</p>}
                        {edu.location && <p>{edu.location}</p>}
                      </div>
                    </div>
                    {edu.description && <p className="text-gray-700 text-sm mt-2">{edu.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Skills */}
          {skills && skills.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
                Skills
              </h2>
              <div className="bg-white/50 rounded-lg p-4 shadow-sm">
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <span key={index} className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const ClassicTheme = () => (
    <div className="max-w-4xl mx-auto bg-white p-8 text-gray-900 font-serif">
      {/* Header */}
      <div className="text-center border-b-4 border-gray-800 pb-6 mb-8">
        <h1 className="text-5xl font-bold text-gray-900 mb-2 tracking-wide">
          {personal.firstName} {personal.lastName}
        </h1>
        <div className="text-lg text-gray-700 space-y-1">
          {personal.email && <p>{personal.email}</p>}
          {personal.phone && <p>{personal.phone}</p>}
          {personal.location && <p>{personal.location}</p>}
          {personal.website && <p>{personal.website}</p>}
          {personal.linkedin && <p>LinkedIn: {personal.linkedin}</p>}
        </div>
      </div>

      {/* Professional Summary */}
      {personal.summary && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center border-b-2 border-gray-300 pb-2">
            PROFESSIONAL SUMMARY
          </h2>
          <p className="text-gray-700 leading-relaxed text-center text-lg">{personal.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center border-b-2 border-gray-300 pb-2">
            PROFESSIONAL EXPERIENCE
          </h2>
          <div className="space-y-6">
            {experience.map((exp, index) => (
              <div key={index} className="border-l-4 border-gray-300 pl-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{exp.jobTitle}</h3>
                    <p className="text-lg text-gray-700 font-semibold">{exp.company}</p>
                  </div>
                  <div className="text-right text-gray-600 font-medium">
                    <p>
                      {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                    </p>
                    {exp.location && <p>{exp.location}</p>}
                  </div>
                </div>
                {exp.description && <p className="text-gray-700 leading-relaxed mt-2">{exp.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center border-b-2 border-gray-300 pb-2">
            EDUCATION
          </h2>
          <div className="space-y-4">
            {education.map((edu, index) => (
              <div key={index} className="border-l-4 border-gray-300 pl-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{edu.degree}</h3>
                    <p className="text-lg text-gray-700 font-semibold">{edu.school}</p>
                    {edu.gpa && <p className="text-gray-600 font-medium">GPA: {edu.gpa}</p>}
                  </div>
                  <div className="text-right text-gray-600 font-medium">
                    {edu.graduationDate && <p>{formatDate(edu.graduationDate)}</p>}
                    {edu.location && <p>{edu.location}</p>}
                  </div>
                </div>
                {edu.description && <p className="text-gray-700 mt-2">{edu.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center border-b-2 border-gray-300 pb-2">
            SKILLS
          </h2>
          <div className="text-center">
            <p className="text-gray-700 text-lg">{skills.join(" • ")}</p>
          </div>
        </div>
      )}
    </div>
  )

  const MinimalTheme = () => (
    <div className="max-w-4xl mx-auto bg-white p-12 text-gray-900 font-sans">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-light text-gray-900 mb-4">
          {personal.firstName} {personal.lastName}
        </h1>
        <div className="text-sm text-gray-500 space-y-1">
          {personal.email && <p>{personal.email}</p>}
          {personal.phone && <p>{personal.phone}</p>}
          {personal.location && <p>{personal.location}</p>}
          {personal.website && <p>{personal.website}</p>}
          {personal.linkedin && <p>{personal.linkedin}</p>}
        </div>
      </div>

      {/* Professional Summary */}
      {personal.summary && (
        <div className="mb-10">
          <h2 className="text-lg font-medium text-gray-900 mb-4 border-b border-gray-200 pb-2">
            Summary
          </h2>
          <p className="text-gray-600 leading-relaxed">{personal.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <div className="mb-10">
          <h2 className="text-lg font-medium text-gray-900 mb-6 border-b border-gray-200 pb-2">
            Experience
          </h2>
          <div className="space-y-8">
            {experience.map((exp, index) => (
              <div key={index}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{exp.jobTitle}</h3>
                    <p className="text-gray-600">{exp.company}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    <p>
                      {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                    </p>
                    {exp.location && <p>{exp.location}</p>}
                  </div>
                </div>
                {exp.description && <p className="text-gray-600 text-sm leading-relaxed mt-2">{exp.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <div className="mb-10">
          <h2 className="text-lg font-medium text-gray-900 mb-6 border-b border-gray-200 pb-2">
            Education
          </h2>
          <div className="space-y-6">
            {education.map((edu, index) => (
              <div key={index}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{edu.degree}</h3>
                    <p className="text-gray-600">{edu.school}</p>
                    {edu.gpa && <p className="text-sm text-gray-500">GPA: {edu.gpa}</p>}
                  </div>
                  <div className="text-sm text-gray-500">
                    {edu.graduationDate && <p>{formatDate(edu.graduationDate)}</p>}
                    {edu.location && <p>{edu.location}</p>}
                  </div>
                </div>
                {edu.description && <p className="text-gray-600 text-sm mt-2">{edu.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <div className="mb-10">
          <h2 className="text-lg font-medium text-gray-900 mb-6 border-b border-gray-200 pb-2">
            Skills
          </h2>
          <div className="flex flex-wrap gap-3">
            {skills.map((skill, index) => (
              <span key={index} className="text-gray-600 text-sm border border-gray-300 px-3 py-1 rounded-full">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  const AcademicTheme = () => (
    <div className="max-w-4xl mx-auto bg-white p-8 text-gray-900 font-sans">
      {/* Header */}
      <div className="border-b-4 border-indigo-600 pb-6 mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {personal.firstName} {personal.lastName}
        </h1>
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            {personal.email && <p><strong>Email:</strong> {personal.email}</p>}
            {personal.phone && <p><strong>Phone:</strong> {personal.phone}</p>}
          </div>
          <div>
            {personal.location && <p><strong>Location:</strong> {personal.location}</p>}
            {personal.website && <p><strong>Website:</strong> {personal.website}</p>}
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      {personal.summary && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-600 mb-4 border-b-2 border-indigo-200 pb-2">
            Research Interests & Professional Summary
          </h2>
          <p className="text-gray-700 leading-relaxed text-lg">{personal.summary}</p>
        </div>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-600 mb-6 border-b-2 border-indigo-200 pb-2">
            Education
          </h2>
          <div className="space-y-6">
            {education.map((edu, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{edu.degree}</h3>
                    <p className="text-lg text-indigo-600 font-semibold">{edu.school}</p>
                    {edu.gpa && <p className="text-gray-600 font-medium">GPA: {edu.gpa}</p>}
                  </div>
                  <div className="text-right text-gray-600">
                    {edu.graduationDate && <p>{formatDate(edu.graduationDate)}</p>}
                    {edu.location && <p>{edu.location}</p>}
                  </div>
                </div>
                {edu.description && <p className="text-gray-700 mt-2">{edu.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-600 mb-6 border-b-2 border-indigo-200 pb-2">
            Professional Experience
          </h2>
          <div className="space-y-6">
            {experience.map((exp, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{exp.jobTitle}</h3>
                    <p className="text-lg text-indigo-600 font-semibold">{exp.company}</p>
                  </div>
                  <div className="text-right text-gray-600">
                    <p>
                      {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                    </p>
                    {exp.location && <p>{exp.location}</p>}
                  </div>
                </div>
                {exp.description && <p className="text-gray-700 leading-relaxed mt-2">{exp.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-600 mb-6 border-b-2 border-indigo-200 pb-2">
            Technical Skills & Competencies
          </h2>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span key={index} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const StartupTheme = () => (
    <div className="max-w-4xl mx-auto bg-gradient-to-br from-orange-50 to-red-50 p-8 text-gray-900 font-sans">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {personal.firstName} {personal.lastName}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {personal.email && (
              <div className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {personal.email}
              </div>
            )}
            {personal.phone && (
              <div className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {personal.phone}
              </div>
            )}
            {personal.location && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {personal.location}
              </div>
            )}
            {personal.website && (
              <div className="flex items-center gap-1">
                <Globe className="h-4 w-4" />
                {personal.website}
              </div>
            )}
            {personal.linkedin && (
              <div className="flex items-center gap-1">
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </div>
            )}
          </div>
        </div>
        <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
          <span className="text-white text-2xl font-bold">
            {personal.firstName?.[0]}{personal.lastName?.[0]}
          </span>
        </div>
      </div>

      {/* Professional Summary */}
      {personal.summary && (
        <div className="mb-8 bg-white/70 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
            About
          </h2>
          <p className="text-gray-700 leading-relaxed">{personal.summary}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          {/* Experience */}
          {experience && experience.length > 0 && (
            <div className="bg-white/70 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
                Experience
              </h2>
              <div className="space-y-6">
                {experience.map((exp, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{exp.jobTitle}</h3>
                        <p className="text-orange-600 font-semibold">{exp.company}</p>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <p>
                          {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                        </p>
                        {exp.location && <p>{exp.location}</p>}
                      </div>
                    </div>
                    {exp.description && <p className="text-gray-700 text-sm leading-relaxed">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education && education.length > 0 && (
            <div className="bg-white/70 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
                Education
              </h2>
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{edu.degree}</h3>
                        <p className="text-orange-600 font-semibold">{edu.school}</p>
                        {edu.gpa && <p className="text-sm text-gray-600">GPA: {edu.gpa}</p>}
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        {edu.graduationDate && <p>{formatDate(edu.graduationDate)}</p>}
                        {edu.location && <p>{edu.location}</p>}
                      </div>
                    </div>
                    {edu.description && <p className="text-gray-700 text-sm mt-2">{edu.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          {/* Skills */}
          {skills && skills.length > 0 && (
            <div className="bg-white/70 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
                Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <span key={index} className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // Render the appropriate theme
  switch (theme) {
    case "classic":
      return <ClassicTheme />
    case "creative":
      return <CreativeTheme />
    case "minimal":
      return <MinimalTheme />
    case "academic":
      return <AcademicTheme />
    case "startup":
      return <StartupTheme />
    case "modern":
    default:
  return <ModernTheme />
  }
}
