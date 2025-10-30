// Test script for data transformation in AI Analysis
const testFormData = {
  personal: {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@email.com",
    phone: "555-123-4567",
    location: "San Francisco, CA",
    summary: "Experienced software engineer"
  },
  experience: [
    {
      id: 1,
      jobTitle: "Senior Software Engineer",
      company: "Tech Corp",
      location: "San Francisco, CA",
      startDate: "2020-01",
      endDate: "2023-12",
      current: false,
      description: "Led development of microservices architecture"
    }
  ],
  education: [
    {
      id: 1,
      degree: "Bachelor of Science in Computer Science",
      school: "University of California",
      location: "Berkeley, CA",
      graduationDate: "2018",
      gpa: "3.8",
      description: "Graduated with honors"
    }
  ],
  skills: ["JavaScript", "Python", "React", "Node.js"]
}

// Transform function (same as in component)
function transformResumeData(data) {
  return {
    ...data,
    personal: {
      ...data.personal,
      name: data.personal?.firstName && data.personal?.lastName 
        ? `${data.personal.firstName} ${data.personal.lastName}`.trim()
        : data.personal?.name || ""
    },
    experience: data.experience?.map(exp => ({
      company: exp.company,
      position: exp.jobTitle,
      startDate: exp.startDate,
      endDate: exp.current ? 'Present' : exp.endDate,
      description: exp.description
    })) || [],
    education: data.education?.map(edu => ({
      institution: edu.school,
      degree: edu.degree,
      graduationYear: edu.graduationDate
    })) || []
  }
}

console.log("🧪 Testing data transformation...\n")

console.log("Original form data:")
console.log(JSON.stringify(testFormData, null, 2))

console.log("\nTransformed data:")
const transformed = transformResumeData(testFormData)
console.log(JSON.stringify(transformed, null, 2))

console.log("\n✅ Data transformation test completed!")
console.log("Key transformations:")
console.log("- firstName + lastName → name:", transformed.personal.name)
console.log("- jobTitle → position:", transformed.experience[0]?.position)
console.log("- school → institution:", transformed.education[0]?.institution)
console.log("- graduationDate → graduationYear:", transformed.education[0]?.graduationYear)
