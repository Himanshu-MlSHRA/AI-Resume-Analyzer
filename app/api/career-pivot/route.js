import { NextResponse } from "next/server"
import { analyzeCareerPivot } from "@/lib/career-pivot-analyzer"

export async function POST(request) {
  try {
    const { currentRole, targetRole, resumeData } = await request.json()
    
    if (!currentRole || !targetRole) {
      return NextResponse.json({ 
        error: "Current role and target role are required",
        analysis: null
      }, { status: 400 })
    }

    if (!resumeData) {
      return NextResponse.json({ 
        error: "Resume data is required for analysis",
        analysis: null
      }, { status: 400 })
    }

    // Transform resume data to match expected format
    const transformedData = {
      ...resumeData,
      personal: {
        ...resumeData.personal,
        name: resumeData.personal?.firstName && resumeData.personal?.lastName 
          ? `${resumeData.personal.firstName} ${resumeData.personal.lastName}`.trim()
          : resumeData.personal?.name || ""
      },
      experience: resumeData.experience?.map(exp => ({
        company: exp.company,
        position: exp.jobTitle,
        startDate: exp.startDate,
        endDate: exp.current ? 'Present' : exp.endDate,
        description: exp.description
      })) || [],
      education: resumeData.education?.map(edu => ({
        institution: edu.school,
        degree: edu.degree,
        graduationYear: edu.graduationDate
      })) || []
    }

    // Perform career pivot analysis
    const analysis = analyzeCareerPivot(currentRole, targetRole, transformedData)

    return NextResponse.json({ 
      analysis,
      message: "Career pivot analysis completed successfully"
    })
  } catch (error) {
    console.error("Career pivot analysis error:", error)
    
    return NextResponse.json(
      { 
        error: error.message || "Failed to analyze career pivot",
        analysis: null
      },
      { status: 500 }
    )
  }
}

// GET endpoint to retrieve available career transitions
export async function GET() {
  try {
    const availableTransitions = [
      {
        key: 'teacher-to-ux-designer',
        from: 'Teacher',
        to: 'UX Designer',
        description: 'Transition from education to user experience design'
      },
      {
        key: 'marketing-to-data-scientist',
        from: 'Marketing',
        to: 'Data Scientist',
        description: 'Move from marketing to data science and analytics'
      },
      {
        key: 'sales-to-product-manager',
        from: 'Sales',
        to: 'Product Manager',
        description: 'Transition from sales to product management'
      },
      {
        key: 'accountant-to-software-developer',
        from: 'Accountant',
        to: 'Software Developer',
        description: 'Move from accounting to software development'
      }
    ]

    return NextResponse.json({
      transitions: availableTransitions,
      message: "Available career transitions retrieved successfully"
    })
  } catch (error) {
    console.error("Error retrieving career transitions:", error)
    
    return NextResponse.json(
      { 
        error: "Failed to retrieve career transitions"
      },
      { status: 500 }
    )
  }
}
