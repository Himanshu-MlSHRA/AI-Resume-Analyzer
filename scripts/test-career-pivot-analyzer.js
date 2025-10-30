// Test script for Career Path Pivot Analyzer
import { analyzeCareerPivot } from '../lib/career-pivot-analyzer.js'

// Sample resume data for a teacher wanting to become a UX designer
const teacherResumeData = {
  personal: {
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "555-123-4567",
    location: "San Francisco, CA",
    summary: "Experienced elementary school teacher with 5+ years of experience in curriculum development, student assessment, and classroom management. Passionate about creating engaging learning experiences and helping students reach their potential."
  },
  experience: [
    {
      company: "Lincoln Elementary School",
      position: "Elementary School Teacher",
      startDate: "2019-09",
      endDate: "Present",
      description: "Developed and implemented lesson plans for 25+ students. Created engaging educational materials and activities. Conducted student assessments and provided feedback. Managed classroom behavior and fostered positive learning environment. Collaborated with parents and administration on student progress."
    },
    {
      company: "Roosevelt Middle School",
      position: "Substitute Teacher",
      startDate: "2018-01",
      endDate: "2019-06",
      description: "Taught various subjects across different grade levels. Adapted quickly to different classroom environments. Maintained lesson continuity and student engagement. Provided feedback to regular teachers on student progress."
    }
  ],
  education: [
    {
      institution: "University of California, Berkeley",
      degree: "Bachelor of Education",
      graduationYear: "2017"
    }
  ],
  skills: ["Communication", "Lesson Planning", "Student Assessment", "Classroom Management", "Curriculum Development", "Presentation Skills", "Problem Solving", "Patience"]
}

// Test the career pivot analyzer
console.log("🧪 Testing Career Path Pivot Analyzer...\n")

try {
  const analysis = analyzeCareerPivot("Teacher", "UX Designer", teacherResumeData)
  
  console.log("📊 Career Pivot Analysis Results:")
  console.log("=" .repeat(60))
  console.log(`Transition: ${analysis.currentRole} → ${analysis.targetRole}`)
  console.log(`Confidence Score: ${analysis.confidenceScore.score}/100 (${analysis.confidenceScore.level})`)
  console.log(`Transferable Skills: ${analysis.confidenceScore.factors.transferableSkills}`)
  console.log(`Skills to Learn: ${analysis.skillGapAnalysis.totalGaps}`)
  console.log(`Keyword Translations: ${analysis.keywordTranslations.length}`)
  console.log()
  
  console.log("🎯 Transferable Skills Found:")
  console.log("-".repeat(40))
  analysis.transferableSkills.forEach((skill, index) => {
    console.log(`${index + 1}. ${skill.skill} (${skill.confidence})`)
    console.log(`   Description: ${skill.description}`)
    console.log(`   Evidence: ${skill.currentEvidence}`)
    console.log()
  })
  
  console.log("📚 Skills You Need to Learn:")
  console.log("-".repeat(40))
  analysis.skillGapAnalysis.missing.forEach((skill, index) => {
    console.log(`${index + 1}. ${skill.skill} (Priority ${skill.priority})`)
  })
  console.log()
  
  console.log("🔄 Keyword Translation Guide:")
  console.log("-".repeat(40))
  analysis.keywordTranslations.forEach((translation, index) => {
    console.log(`${index + 1}. "${translation.current}" → "${translation.target}"`)
    console.log(`   Context: ${translation.context}`)
    console.log(`   Suggestion: ${translation.suggestion}`)
    console.log()
  })
  
  console.log("📋 Action Plan - Immediate (30 days):")
  console.log("-".repeat(40))
  analysis.actionPlan.immediate.forEach((action, index) => {
    console.log(`${index + 1}. ${action}`)
  })
  console.log()
  
  console.log("💡 Portfolio Project Ideas:")
  console.log("-".repeat(40))
  analysis.portfolioSuggestions.forEach((suggestion, index) => {
    console.log(`${index + 1}. ${suggestion}`)
  })
  console.log()
  
  console.log("✅ Career Pivot Analyzer test completed successfully!")
  
} catch (error) {
  console.error("❌ Test failed:", error.message)
  console.error(error.stack)
}

// Test with minimal data
console.log("\n" + "=".repeat(60))
console.log("🧪 Testing with minimal resume data...\n")

const minimalResumeData = {
  personal: {
    name: "John Doe",
    email: "john@email.com"
  },
  skills: ["Communication", "Problem Solving"]
}

try {
  const minimalAnalysis = analyzeCareerPivot("Marketing", "Data Scientist", minimalResumeData)
  
  console.log("📊 Minimal Resume Analysis:")
  console.log(`Transition: ${minimalAnalysis.currentRole} → ${minimalAnalysis.targetRole}`)
  console.log(`Confidence Score: ${minimalAnalysis.confidenceScore.score}/100 (${minimalAnalysis.confidenceScore.level})`)
  console.log(`Transferable Skills: ${minimalAnalysis.confidenceScore.factors.transferableSkills}`)
  console.log(`Skills to Learn: ${minimalAnalysis.skillGapAnalysis.totalGaps}`)
  
  console.log("\n✅ Minimal resume test completed successfully!")
  
} catch (error) {
  console.error("❌ Minimal resume test failed:", error.message)
}
