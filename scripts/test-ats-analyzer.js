// Test script for ATS Score Simulator
import { analyzeATSCompatibility } from '../lib/ats-score-simulator.js'

// Sample resume data for testing
const sampleResumeData = {
  personal: {
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "555-123-4567",
    location: "San Francisco, CA",
    summary: "Experienced software engineer with 5+ years of experience in full-stack development, specializing in React, Node.js, and cloud technologies. Proven track record of delivering scalable applications and leading development teams."
  },
  experience: [
    {
      company: "Tech Corp",
      position: "Senior Software Engineer",
      startDate: "2020-01",
      endDate: "Present",
      description: "Led development of microservices architecture using Node.js and React. Increased system performance by 40% and reduced deployment time by 60%. Managed team of 5 developers and implemented CI/CD pipelines."
    },
    {
      company: "StartupXYZ",
      position: "Full Stack Developer",
      startDate: "2018-06",
      endDate: "2019-12",
      description: "Developed web applications using JavaScript, Python, and PostgreSQL. Implemented automated testing reducing bugs by 30%. Collaborated with product team to deliver features on time."
    }
  ],
  education: [
    {
      institution: "University of California",
      degree: "Bachelor of Science in Computer Science",
      graduationYear: "2018"
    }
  ],
  skills: [
    "JavaScript", "Python", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "Git",
    "Agile", "Leadership", "Problem Solving", "Communication", "Project Management"
  ]
}

// Test the ATS analyzer
console.log("🧪 Testing ATS Score Simulator...\n")

try {
  const analysis = analyzeATSCompatibility(sampleResumeData)
  
  console.log("📊 ATS Analysis Results:")
  console.log("=" .repeat(50))
  console.log(`Overall Score: ${analysis.totalScore}/100 (${analysis.compatibility})`)
  console.log(`Summary: ${analysis.summary}\n`)
  
  console.log("📈 Category Breakdown:")
  console.log("-".repeat(30))
  Object.entries(analysis.categoryBreakdown).forEach(([category, data]) => {
    console.log(`${category.toUpperCase()}: ${data.score}/100`)
    if (data.feedback && data.feedback.length > 0) {
      console.log(`  Feedback: ${data.feedback[0]}`)
    }
    if (data.improvements && data.improvements.length > 0) {
      console.log(`  Improvement: ${data.improvements[0]}`)
    }
    console.log()
  })
  
  console.log("🔧 Top Improvements:")
  console.log("-".repeat(20))
  analysis.improvements.slice(0, 5).forEach((improvement, index) => {
    console.log(`${index + 1}. ${improvement}`)
  })
  
  console.log("\n✅ ATS Analyzer test completed successfully!")
  
} catch (error) {
  console.error("❌ Test failed:", error.message)
  console.error(error.stack)
}

// Test with minimal resume data
console.log("\n" + "=".repeat(60))
console.log("🧪 Testing with minimal resume data...\n")

const minimalResumeData = {
  personal: {
    name: "Jane Smith",
    email: "jane@email.com"
  },
  skills: ["JavaScript", "HTML", "CSS"]
}

try {
  const minimalAnalysis = analyzeATSCompatibility(minimalResumeData)
  
  console.log("📊 Minimal Resume Analysis:")
  console.log(`Overall Score: ${minimalAnalysis.totalScore}/100 (${minimalAnalysis.compatibility})`)
  console.log(`Summary: ${minimalAnalysis.summary}\n`)
  
  console.log("🔧 Key Improvements Needed:")
  minimalAnalysis.improvements.slice(0, 3).forEach((improvement, index) => {
    console.log(`${index + 1}. ${improvement}`)
  })
  
  console.log("\n✅ Minimal resume test completed successfully!")
  
} catch (error) {
  console.error("❌ Minimal resume test failed:", error.message)
}
