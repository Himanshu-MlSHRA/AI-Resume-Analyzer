// Test script for Career Pivot API endpoint
const testCareerPivotAPI = async () => {
  console.log("🧪 Testing Career Pivot API...\n")

  // Sample resume data
  const resumeData = {
    personal: {
      firstName: "Sarah",
      lastName: "Johnson",
      email: "sarah.johnson@email.com",
      phone: "555-123-4567",
      location: "San Francisco, CA",
      summary: "Experienced elementary school teacher with 5+ years of experience in curriculum development, student assessment, and classroom management."
    },
    experience: [
      {
        company: "Lincoln Elementary School",
        jobTitle: "Elementary School Teacher",
        startDate: "2019-09",
        endDate: "Present",
        current: true,
        description: "Developed and implemented lesson plans for 25+ students. Created engaging educational materials and activities. Conducted student assessments and provided feedback."
      }
    ],
    education: [
      {
        school: "University of California, Berkeley",
        degree: "Bachelor of Education",
        graduationDate: "2017"
      }
    ],
    skills: ["Communication", "Lesson Planning", "Student Assessment", "Classroom Management", "Curriculum Development"]
  }

  try {
    // Test POST request
    console.log("📤 Sending POST request to /api/career-pivot...")
    const response = await fetch("http://localhost:3000/api/career-pivot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        currentRole: "Teacher",
        targetRole: "UX Designer",
        resumeData: resumeData
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    
    console.log("✅ POST request successful!")
    console.log("📊 Analysis Results:")
    console.log(`- Transition: ${data.analysis.currentRole} → ${data.analysis.targetRole}`)
    console.log(`- Confidence Score: ${data.analysis.confidenceScore.score}/100 (${data.analysis.confidenceScore.level})`)
    console.log(`- Transferable Skills: ${data.analysis.confidenceScore.factors.transferableSkills}`)
    console.log(`- Skills to Learn: ${data.analysis.skillGapAnalysis.totalGaps}`)
    console.log(`- Keyword Translations: ${data.analysis.keywordTranslations.length}`)
    console.log(`- Portfolio Suggestions: ${data.analysis.portfolioSuggestions.length}`)
    console.log()

    // Test GET request
    console.log("📤 Sending GET request to /api/career-pivot...")
    const getResponse = await fetch("http://localhost:3000/api/career-pivot")
    
    if (!getResponse.ok) {
      throw new Error(`HTTP error! status: ${getResponse.status}`)
    }

    const getData = await getResponse.json()
    
    console.log("✅ GET request successful!")
    console.log("📋 Available Transitions:")
    getData.transitions.forEach((transition, index) => {
      console.log(`${index + 1}. ${transition.from} → ${transition.to}`)
      console.log(`   ${transition.description}`)
    })

    console.log("\n🎉 All API tests completed successfully!")

  } catch (error) {
    console.error("❌ API test failed:", error.message)
    if (error.message.includes("fetch")) {
      console.error("💡 Make sure your development server is running on http://localhost:3000")
    }
  }
}

// Run the test
testCareerPivotAPI()
