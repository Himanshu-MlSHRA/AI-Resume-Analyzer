// Test script for analyze-resume API endpoint
const testResumeData = {
  personal: {
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "555-123-4567",
    location: "San Francisco, CA",
    summary: "Experienced software engineer with 5+ years of experience in full-stack development."
  },
  experience: [
    {
      company: "Tech Corp",
      position: "Senior Software Engineer",
      startDate: "2020-01",
      endDate: "Present",
      description: "Led development of microservices architecture using Node.js and React."
    }
  ],
  education: [
    {
      institution: "University of California",
      degree: "Bachelor of Science in Computer Science",
      graduationYear: "2018"
    }
  ],
  skills: ["JavaScript", "Python", "React", "Node.js", "AWS"]
}

async function testAnalyzeResumeAPI() {
  console.log("🧪 Testing analyze-resume API endpoint...\n")
  
  try {
    const response = await fetch('http://localhost:3000/api/analyze-resume', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resumeData: testResumeData }),
    })

    console.log(`Status: ${response.status}`)
    console.log(`Status Text: ${response.statusText}`)
    
    if (!response.ok) {
      const errorText = await response.text()
      console.log("Error Response:", errorText)
      return
    }

    const data = await response.json()
    console.log("✅ API Response received successfully!")
    console.log("Analysis data keys:", Object.keys(data))
    
    if (data.analysis) {
      console.log("Overall Score:", data.analysis.overallScore)
      console.log("Sections:", Object.keys(data.analysis.sections || {}))
    }
    
  } catch (error) {
    console.error("❌ API Test failed:", error.message)
    console.error("Error details:", error)
  }
}

// Run the test
testAnalyzeResumeAPI()
