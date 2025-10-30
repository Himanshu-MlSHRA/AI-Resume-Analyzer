/**
 * PDF Generation Service
 * Generates PDFs using the same template components as the preview
 */

class PDFGenerator {
  constructor() {
    this.isClient = typeof window !== 'undefined'
  }

  /**
   * Generate PDF from resume data using the same template as preview
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {Promise<Blob>} - PDF blob
   */
  async generatePDF(resumeData, theme = 'modern') {
    if (!this.isClient) {
      throw new Error('PDF generation must be called from client side')
    }

    // Validate required data
    if (!resumeData || !resumeData.personal) {
      throw new Error('Invalid resume data provided')
    }

    try {
      // Use html2canvas and jsPDF for reliable PDF generation
      return await this.generateCanvasPDF(resumeData, theme)
    } catch (error) {
      console.error('PDF generation error:', error)
      
      // Fallback: Generate HTML and let browser handle PDF
      try {
        return await this.generateBrowserPDF(resumeData, theme)
      } catch (fallbackError) {
        console.error('Fallback PDF generation failed:', fallbackError)
        throw new Error('PDF generation failed. Please try again.')
      }
    }
  }

  /**
   * Generate PDF using html2canvas and jsPDF with direct HTML generation
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {Promise<Blob>} - PDF blob
   */
  async generateCanvasPDF(resumeData, theme) {
    try {
      // Dynamically import the libraries
      const html2canvas = (await import('html2canvas')).default
      const jsPDF = (await import('jspdf')).jsPDF

      // Create a temporary container for the resume
      const container = document.createElement('div')
      container.style.position = 'absolute'
      container.style.left = '-9999px'
      container.style.top = '-9999px'
      container.style.width = '210mm' // A4 width
      container.style.height = '297mm' // A4 height
      container.style.backgroundColor = 'white'
      container.style.padding = '20mm'
      container.style.fontFamily = 'Arial, sans-serif'
      container.style.fontSize = '12px'
      container.style.lineHeight = '1.4'
      container.style.overflow = 'hidden'
      
      // Add Tailwind CSS for proper styling
      const tailwindLink = document.createElement('link')
      tailwindLink.rel = 'stylesheet'
      tailwindLink.href = 'https://cdn.tailwindcss.com'
      document.head.appendChild(tailwindLink)
      
      // Add to DOM temporarily
      document.body.appendChild(container)
      
      try {
        // Generate HTML content directly using the same logic as the React component
        const htmlContent = this.generateResumeHTML(resumeData, theme)
        container.innerHTML = htmlContent
        
        // Wait for all styles and fonts to load
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        // Convert to canvas with high quality settings
        const canvas = await html2canvas(container, {
          scale: 3, // Higher scale for better quality
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          width: container.offsetWidth,
          height: container.offsetHeight,
          logging: false,
          foreignObjectRendering: true,
          removeContainer: false
        })
        
        // Create PDF
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        })
        
        const imgData = canvas.toDataURL('image/png', 1.0)
        const imgWidth = 210 // A4 width in mm
        const pageHeight = 295 // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width
        let heightLeft = imgHeight
        
        let position = 0
        
        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
        
        // Add additional pages if needed
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight
          pdf.addPage()
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
          heightLeft -= pageHeight
        }
        
        // Generate blob
        const pdfBlob = pdf.output('blob')
        
        return pdfBlob
        
      } finally {
        // Clean up
        if (document.body.contains(container)) {
          document.body.removeChild(container)
        }
        if (document.head.contains(tailwindLink)) {
          document.head.removeChild(tailwindLink)
        }
      }
    } catch (error) {
      console.error('Canvas PDF generation failed:', error)
      // Fallback to browser PDF generation
      return await this.generateBrowserPDF(resumeData, theme)
    }
  }

  /**
   * Generate PDF using browser's print functionality
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {Promise<Blob>} - PDF blob
   */
  async generateBrowserPDF(resumeData, theme) {
    // Create a temporary container for the resume
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.left = '-9999px'
    container.style.top = '-9999px'
    container.style.width = '210mm' // A4 width
    container.style.height = '297mm' // A4 height
    container.style.backgroundColor = 'white'
    container.style.padding = '20mm'
    container.style.fontFamily = 'Arial, sans-serif'
    container.style.fontSize = '12px'
    container.style.lineHeight = '1.4'
    
    // Generate HTML content
    const htmlContent = this.generateHTML(resumeData, theme)
    container.innerHTML = htmlContent
    
    // Add to DOM temporarily
    document.body.appendChild(container)
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=600')
    
    if (!printWindow) {
      throw new Error('Unable to open print window')
    }
    
    // Write content to print window
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Resume - ${resumeData.personal.firstName} ${resumeData.personal.lastName}</title>
        <style>
          @page {
            size: A4;
            margin: 0.5in;
          }
          body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            margin: 0;
            padding: 0;
          }
          .resume-container {
            max-width: 100%;
            margin: 0 auto;
          }
        </style>
      </head>
      <body>
        <div class="resume-container">
          ${container.innerHTML}
        </div>
      </body>
      </html>
    `)
    
    printWindow.document.close()
    
    // Wait for content to load
    await new Promise(resolve => {
      printWindow.onload = resolve
    })
    
    // Trigger print dialog
    printWindow.print()
    
    // Clean up
    document.body.removeChild(container)
    
    // Return a simple text-based PDF as fallback
    return this.generateTextPDF(resumeData, theme)
  }

  /**
   * Generate a simple text-based PDF
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {Blob} - PDF blob
   */
  generateTextPDF(resumeData, theme) {
    const textContent = this.generateTextContent(resumeData, theme)
    
    // Create a simple PDF-like structure
    const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length ${textContent.length + 100}
>>
stream
BT
/F1 12 Tf
50 750 Td
(${textContent.replace(/[()\\]/g, '\\$&').replace(/\n/g, ') Tj T* (')}) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000274 00000 n 
0000000500 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
${600 + textContent.length}
%%EOF`
    
    return new Blob([pdfContent], { type: 'application/pdf' })
  }

  /**
   * Generate HTML content using the same template as preview
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {string} - HTML content
   */
  generateHTML(resumeData, theme) {
    return this.generateResumeHTML(resumeData, theme)
  }

  /**
   * Generate resume HTML content that matches the React component exactly
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {string} - HTML content
   */
  generateResumeHTML(resumeData, theme) {
    if (!resumeData || !resumeData.personal) return '<div>Invalid resume data</div>'

    const { personal, experience, education, skills } = resumeData

    const formatDate = (dateString) => {
      if (!dateString) return ""
      const date = new Date(dateString)
      return date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    }

    // Generate theme-specific HTML
    switch (theme) {
      case "classic":
        return this.generateClassicHTML(personal, experience, education, skills, formatDate)
      case "creative":
        return this.generateCreativeHTML(personal, experience, education, skills, formatDate)
      case "minimal":
        return this.generateMinimalHTML(personal, experience, education, skills, formatDate)
      case "academic":
        return this.generateAcademicHTML(personal, experience, education, skills, formatDate)
      case "startup":
        return this.generateStartupHTML(personal, experience, education, skills, formatDate)
      case "modern":
      default:
        return this.generateModernHTML(personal, experience, education, skills, formatDate)
    }
  }

  generateModernHTML(personal, experience, education, skills, formatDate) {
    return `
      <div class="max-w-4xl mx-auto bg-white p-8 text-gray-900 font-sans">
        <!-- Header -->
        <div class="border-b-2 border-gray-200 pb-6 mb-6">
          <h1 class="text-4xl font-bold text-gray-900 mb-2">
            ${personal.firstName} ${personal.lastName}
          </h1>
          <div class="flex flex-wrap gap-4 text-sm text-gray-600">
            ${personal.email ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>${personal.email}</div>` : ''}
            ${personal.phone ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>${personal.phone}</div>` : ''}
            ${personal.location ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>${personal.location}</div>` : ''}
            ${personal.website ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>${personal.website}</div>` : ''}
            ${personal.linkedin ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>LinkedIn</div>` : ''}
          </div>
        </div>

        <!-- Professional Summary -->
        ${personal.summary ? `
          <div class="mb-6">
            <h2 class="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Professional Summary</h2>
            <p class="text-gray-700 leading-relaxed">${personal.summary}</p>
          </div>
        ` : ''}

        <!-- Experience -->
        ${experience && experience.length > 0 ? `
          <div class="mb-6">
            <h2 class="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Professional Experience</h2>
            <div class="space-y-4">
              ${experience.map(exp => `
                <div>
                  <div class="flex justify-between items-start mb-1">
                    <div>
                      <h3 class="text-lg font-semibold text-gray-900">${exp.jobTitle}</h3>
                      <p class="text-gray-700 font-medium">${exp.company}</p>
                    </div>
                    <div class="text-right text-sm text-gray-600">
                      <p>${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}</p>
                      ${exp.location ? `<p>${exp.location}</p>` : ''}
                    </div>
                  </div>
                  ${exp.description ? `<p class="text-gray-700 text-sm leading-relaxed mt-2">${exp.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Education -->
        ${education && education.length > 0 ? `
          <div class="mb-6">
            <h2 class="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Education</h2>
            <div class="space-y-3">
              ${education.map(edu => `
                <div>
                  <div class="flex justify-between items-start">
                    <div>
                      <h3 class="text-lg font-semibold text-gray-900">${edu.degree}</h3>
                      <p class="text-gray-700">${edu.school}</p>
                      ${edu.gpa ? `<p class="text-sm text-gray-600">GPA: ${edu.gpa}</p>` : ''}
                    </div>
                    <div class="text-right text-sm text-gray-600">
                      ${edu.graduationDate ? `<p>${formatDate(edu.graduationDate)}</p>` : ''}
                      ${edu.location ? `<p>${edu.location}</p>` : ''}
                    </div>
                  </div>
                  ${edu.description ? `<p class="text-gray-700 text-sm mt-1">${edu.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Skills -->
        ${skills && skills.length > 0 ? `
          <div class="mb-6">
            <h2 class="text-xl font-bold text-gray-900 mb-3 border-b border-gray-200 pb-1">Skills</h2>
            <div class="flex flex-wrap gap-2">
              ${skills.map(skill => `
                <span class="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">${skill}</span>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `
  }

  generateClassicHTML(personal, experience, education, skills, formatDate) {
    return `
      <div class="max-w-4xl mx-auto bg-white p-8 text-gray-900 font-serif">
        <!-- Header -->
        <div class="text-center border-b-4 border-gray-800 pb-6 mb-8">
          <h1 class="text-5xl font-bold text-gray-900 mb-2 tracking-wide">
            ${personal.firstName} ${personal.lastName}
          </h1>
          <div class="text-lg text-gray-700 space-y-1">
            ${personal.email ? `<p>${personal.email}</p>` : ''}
            ${personal.phone ? `<p>${personal.phone}</p>` : ''}
            ${personal.location ? `<p>${personal.location}</p>` : ''}
            ${personal.website ? `<p>${personal.website}</p>` : ''}
            ${personal.linkedin ? `<p>LinkedIn: ${personal.linkedin}</p>` : ''}
          </div>
        </div>

        <!-- Professional Summary -->
        ${personal.summary ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-4 text-center border-b-2 border-gray-300 pb-2">PROFESSIONAL SUMMARY</h2>
            <p class="text-gray-700 leading-relaxed text-center text-lg">${personal.summary}</p>
          </div>
        ` : ''}

        <!-- Experience -->
        ${experience && experience.length > 0 ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-6 text-center border-b-2 border-gray-300 pb-2">PROFESSIONAL EXPERIENCE</h2>
            <div class="space-y-6">
              ${experience.map(exp => `
                <div class="border-l-4 border-gray-300 pl-4">
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h3 class="text-xl font-bold text-gray-900">${exp.jobTitle}</h3>
                      <p class="text-lg text-gray-700 font-semibold">${exp.company}</p>
                    </div>
                    <div class="text-right text-gray-600 font-medium">
                      <p>${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}</p>
                      ${exp.location ? `<p>${exp.location}</p>` : ''}
                    </div>
                  </div>
                  ${exp.description ? `<p class="text-gray-700 leading-relaxed mt-2">${exp.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Education -->
        ${education && education.length > 0 ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-6 text-center border-b-2 border-gray-300 pb-2">EDUCATION</h2>
            <div class="space-y-4">
              ${education.map(edu => `
                <div class="border-l-4 border-gray-300 pl-4">
                  <div class="flex justify-between items-start">
                    <div>
                      <h3 class="text-xl font-bold text-gray-900">${edu.degree}</h3>
                      <p class="text-lg text-gray-700 font-semibold">${edu.school}</p>
                      ${edu.gpa ? `<p class="text-gray-600 font-medium">GPA: ${edu.gpa}</p>` : ''}
                    </div>
                    <div class="text-right text-gray-600 font-medium">
                      ${edu.graduationDate ? `<p>${formatDate(edu.graduationDate)}</p>` : ''}
                      ${edu.location ? `<p>${edu.location}</p>` : ''}
                    </div>
                  </div>
                  ${edu.description ? `<p class="text-gray-700 mt-2">${edu.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Skills -->
        ${skills && skills.length > 0 ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-6 text-center border-b-2 border-gray-300 pb-2">SKILLS</h2>
            <div class="text-center">
              <p class="text-gray-700 text-lg">${skills.join(" • ")}</p>
            </div>
          </div>
        ` : ''}
      </div>
    `
  }

  generateCreativeHTML(personal, experience, education, skills, formatDate) {
    return `
      <div class="max-w-4xl mx-auto bg-gradient-to-br from-purple-50 to-indigo-100 p-8 text-gray-900 font-sans">
        <!-- Header with Photo -->
        <div class="flex items-start gap-8 mb-8">
          <!-- Profile Photo -->
          <div class="flex-shrink-0">
            <div class="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
              ${personal.photo ? `
                <img src="${personal.photo}" alt="${personal.firstName} ${personal.lastName}" class="w-full h-full object-cover" />
              ` : `
                <div class="w-full h-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center">
                  <span class="text-white text-2xl font-bold">${personal.firstName?.[0] || ''}${personal.lastName?.[0] || ''}</span>
                </div>
              `}
            </div>
          </div>
          
          <!-- Name and Contact -->
          <div class="flex-1">
            <h1 class="text-4xl font-bold text-gray-900 mb-2">
              ${personal.firstName} ${personal.lastName}
            </h1>
            <div class="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
              ${personal.email ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>${personal.email}</div>` : ''}
              ${personal.phone ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>${personal.phone}</div>` : ''}
              ${personal.location ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>${personal.location}</div>` : ''}
              ${personal.website ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>${personal.website}</div>` : ''}
              ${personal.linkedin ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>LinkedIn</div>` : ''}
            </div>
          </div>
        </div>

        <!-- Professional Summary -->
        ${personal.summary ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div class="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
              About Me
            </h2>
            <p class="text-gray-700 leading-relaxed text-lg">${personal.summary}</p>
          </div>
        ` : ''}

        <div class="grid md:grid-cols-2 gap-8">
          <!-- Left Column -->
          <div class="space-y-8">
            <!-- Experience -->
            ${experience && experience.length > 0 ? `
              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div class="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
                  Experience
                </h2>
                <div class="space-y-6">
                  ${experience.map(exp => `
                    <div class="bg-white/50 rounded-lg p-4 shadow-sm">
                      <div class="flex justify-between items-start mb-2">
                        <div>
                          <h3 class="text-lg font-semibold text-gray-900">${exp.jobTitle}</h3>
                          <p class="text-purple-600 font-medium">${exp.company}</p>
                        </div>
                        <div class="text-right text-sm text-gray-600">
                          <p>${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}</p>
                          ${exp.location ? `<p>${exp.location}</p>` : ''}
                        </div>
                      </div>
                      ${exp.description ? `<p class="text-gray-700 text-sm leading-relaxed">${exp.description}</p>` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <!-- Education -->
            ${education && education.length > 0 ? `
              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div class="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
                  Education
                </h2>
                <div class="space-y-4">
                  ${education.map(edu => `
                    <div class="bg-white/50 rounded-lg p-4 shadow-sm">
                      <div class="flex justify-between items-start">
                        <div>
                          <h3 class="text-lg font-semibold text-gray-900">${edu.degree}</h3>
                          <p class="text-purple-600">${edu.school}</p>
                          ${edu.gpa ? `<p class="text-sm text-gray-600">GPA: ${edu.gpa}</p>` : ''}
                        </div>
                        <div class="text-right text-sm text-gray-600">
                          ${edu.graduationDate ? `<p>${formatDate(edu.graduationDate)}</p>` : ''}
                          ${edu.location ? `<p>${edu.location}</p>` : ''}
                        </div>
                      </div>
                      ${edu.description ? `<p class="text-gray-700 text-sm mt-2">${edu.description}</p>` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Right Column -->
          <div class="space-y-8">
            <!-- Skills -->
            ${skills && skills.length > 0 ? `
              <div>
                <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div class="w-1 h-8 bg-gradient-to-b from-purple-500 to-indigo-500 rounded"></div>
                  Skills
                </h2>
                <div class="bg-white/50 rounded-lg p-4 shadow-sm">
                  <div class="flex flex-wrap gap-2">
                    ${skills.map(skill => `
                      <span class="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-3 py-1 rounded-full text-sm font-medium">${skill}</span>
                    `).join('')}
                  </div>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `
  }

  generateMinimalHTML(personal, experience, education, skills, formatDate) {
    return `
      <div class="max-w-4xl mx-auto bg-white p-12 text-gray-900 font-sans">
        <!-- Header -->
        <div class="text-center mb-12">
          <h1 class="text-4xl font-light text-gray-900 mb-4">
            ${personal.firstName} ${personal.lastName}
          </h1>
          <div class="text-sm text-gray-500 space-y-1">
            ${personal.email ? `<p>${personal.email}</p>` : ''}
            ${personal.phone ? `<p>${personal.phone}</p>` : ''}
            ${personal.location ? `<p>${personal.location}</p>` : ''}
            ${personal.website ? `<p>${personal.website}</p>` : ''}
            ${personal.linkedin ? `<p>${personal.linkedin}</p>` : ''}
          </div>
        </div>

        <!-- Professional Summary -->
        ${personal.summary ? `
          <div class="mb-10">
            <h2 class="text-lg font-medium text-gray-900 mb-4 border-b border-gray-200 pb-2">Summary</h2>
            <p class="text-gray-600 leading-relaxed">${personal.summary}</p>
          </div>
        ` : ''}

        <!-- Experience -->
        ${experience && experience.length > 0 ? `
          <div class="mb-10">
            <h2 class="text-lg font-medium text-gray-900 mb-6 border-b border-gray-200 pb-2">Experience</h2>
            <div class="space-y-8">
              ${experience.map(exp => `
                <div>
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h3 class="text-lg font-medium text-gray-900">${exp.jobTitle}</h3>
                      <p class="text-gray-600">${exp.company}</p>
                    </div>
                    <div class="text-sm text-gray-500">
                      <p>${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}</p>
                      ${exp.location ? `<p>${exp.location}</p>` : ''}
                    </div>
                  </div>
                  ${exp.description ? `<p class="text-gray-600 text-sm leading-relaxed mt-2">${exp.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Education -->
        ${education && education.length > 0 ? `
          <div class="mb-10">
            <h2 class="text-lg font-medium text-gray-900 mb-6 border-b border-gray-200 pb-2">Education</h2>
            <div class="space-y-6">
              ${education.map(edu => `
                <div>
                  <div class="flex justify-between items-start">
                    <div>
                      <h3 class="text-lg font-medium text-gray-900">${edu.degree}</h3>
                      <p class="text-gray-600">${edu.school}</p>
                      ${edu.gpa ? `<p class="text-sm text-gray-500">GPA: ${edu.gpa}</p>` : ''}
                    </div>
                    <div class="text-sm text-gray-500">
                      ${edu.graduationDate ? `<p>${formatDate(edu.graduationDate)}</p>` : ''}
                      ${edu.location ? `<p>${edu.location}</p>` : ''}
                    </div>
                  </div>
                  ${edu.description ? `<p class="text-gray-600 text-sm mt-2">${edu.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Skills -->
        ${skills && skills.length > 0 ? `
          <div class="mb-10">
            <h2 class="text-lg font-medium text-gray-900 mb-6 border-b border-gray-200 pb-2">Skills</h2>
            <div class="flex flex-wrap gap-3">
              ${skills.map(skill => `
                <span class="text-gray-600 text-sm border border-gray-300 px-3 py-1 rounded-full">${skill}</span>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `
  }

  generateAcademicHTML(personal, experience, education, skills, formatDate) {
    return `
      <div class="max-w-4xl mx-auto bg-white p-8 text-gray-900 font-sans">
        <!-- Header -->
        <div class="border-b-4 border-indigo-600 pb-6 mb-8">
          <h1 class="text-4xl font-bold text-gray-900 mb-2">
            ${personal.firstName} ${personal.lastName}
          </h1>
          <div class="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              ${personal.email ? `<p><strong>Email:</strong> ${personal.email}</p>` : ''}
              ${personal.phone ? `<p><strong>Phone:</strong> ${personal.phone}</p>` : ''}
            </div>
            <div>
              ${personal.location ? `<p><strong>Location:</strong> ${personal.location}</p>` : ''}
              ${personal.website ? `<p><strong>Website:</strong> ${personal.website}</p>` : ''}
            </div>
          </div>
        </div>

        <!-- Professional Summary -->
        ${personal.summary ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-indigo-600 mb-4 border-b-2 border-indigo-200 pb-2">Research Interests & Professional Summary</h2>
            <p class="text-gray-700 leading-relaxed text-lg">${personal.summary}</p>
          </div>
        ` : ''}

        <!-- Education -->
        ${education && education.length > 0 ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-indigo-600 mb-6 border-b-2 border-indigo-200 pb-2">Education</h2>
            <div class="space-y-6">
              ${education.map(edu => `
                <div class="bg-gray-50 p-4 rounded-lg">
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h3 class="text-xl font-bold text-gray-900">${edu.degree}</h3>
                      <p class="text-lg text-indigo-600 font-semibold">${edu.school}</p>
                      ${edu.gpa ? `<p class="text-gray-600 font-medium">GPA: ${edu.gpa}</p>` : ''}
                    </div>
                    <div class="text-right text-gray-600">
                      ${edu.graduationDate ? `<p>${formatDate(edu.graduationDate)}</p>` : ''}
                      ${edu.location ? `<p>${edu.location}</p>` : ''}
                    </div>
                  </div>
                  ${edu.description ? `<p class="text-gray-700 mt-2">${edu.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Experience -->
        ${experience && experience.length > 0 ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-indigo-600 mb-6 border-b-2 border-indigo-200 pb-2">Professional Experience</h2>
            <div class="space-y-6">
              ${experience.map(exp => `
                <div class="bg-gray-50 p-4 rounded-lg">
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h3 class="text-xl font-bold text-gray-900">${exp.jobTitle}</h3>
                      <p class="text-lg text-indigo-600 font-semibold">${exp.company}</p>
                    </div>
                    <div class="text-right text-gray-600">
                      <p>${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}</p>
                      ${exp.location ? `<p>${exp.location}</p>` : ''}
                    </div>
                  </div>
                  ${exp.description ? `<p class="text-gray-700 leading-relaxed mt-2">${exp.description}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Skills -->
        ${skills && skills.length > 0 ? `
          <div class="mb-8">
            <h2 class="text-2xl font-bold text-indigo-600 mb-6 border-b-2 border-indigo-200 pb-2">Technical Skills & Competencies</h2>
            <div class="bg-gray-50 p-4 rounded-lg">
              <div class="flex flex-wrap gap-2">
                ${skills.map(skill => `
                  <span class="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">${skill}</span>
                `).join('')}
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `
  }

  generateStartupHTML(personal, experience, education, skills, formatDate) {
    return `
      <div class="max-w-4xl mx-auto bg-gradient-to-br from-orange-50 to-red-50 p-8 text-gray-900 font-sans">
        <!-- Header -->
        <div class="flex items-start justify-between mb-8">
          <div>
            <h1 class="text-4xl font-bold text-gray-900 mb-2">
              ${personal.firstName} ${personal.lastName}
            </h1>
            <div class="flex flex-wrap gap-4 text-sm text-gray-600">
              ${personal.email ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>${personal.email}</div>` : ''}
              ${personal.phone ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>${personal.phone}</div>` : ''}
              ${personal.location ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>${personal.location}</div>` : ''}
              ${personal.website ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>${personal.website}</div>` : ''}
              ${personal.linkedin ? `<div class="flex items-center gap-1"><svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>LinkedIn</div>` : ''}
            </div>
          </div>
          <div class="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
            <span class="text-white text-2xl font-bold">${personal.firstName?.[0] || ''}${personal.lastName?.[0] || ''}</span>
          </div>
        </div>

        <!-- Professional Summary -->
        ${personal.summary ? `
          <div class="mb-8 bg-white/70 rounded-lg p-6">
            <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div class="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
              About
            </h2>
            <p class="text-gray-700 leading-relaxed">${personal.summary}</p>
          </div>
        ` : ''}

        <div class="grid md:grid-cols-2 gap-8">
          <!-- Left Column -->
          <div class="space-y-8">
            <!-- Experience -->
            ${experience && experience.length > 0 ? `
              <div class="bg-white/70 rounded-lg p-6">
                <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div class="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
                  Experience
                </h2>
                <div class="space-y-6">
                  ${experience.map(exp => `
                    <div>
                      <div class="flex justify-between items-start mb-2">
                        <div>
                          <h3 class="text-lg font-bold text-gray-900">${exp.jobTitle}</h3>
                          <p class="text-orange-600 font-semibold">${exp.company}</p>
                        </div>
                        <div class="text-right text-sm text-gray-600">
                          <p>${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}</p>
                          ${exp.location ? `<p>${exp.location}</p>` : ''}
                        </div>
                      </div>
                      ${exp.description ? `<p class="text-gray-700 text-sm leading-relaxed">${exp.description}</p>` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <!-- Education -->
            ${education && education.length > 0 ? `
              <div class="bg-white/70 rounded-lg p-6">
                <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div class="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
                  Education
                </h2>
                <div class="space-y-4">
                  ${education.map(edu => `
                    <div>
                      <div class="flex justify-between items-start">
                        <div>
                          <h3 class="text-lg font-bold text-gray-900">${edu.degree}</h3>
                          <p class="text-orange-600 font-semibold">${edu.school}</p>
                          ${edu.gpa ? `<p class="text-sm text-gray-600">GPA: ${edu.gpa}</p>` : ''}
                        </div>
                        <div class="text-right text-sm text-gray-600">
                          ${edu.graduationDate ? `<p>${formatDate(edu.graduationDate)}</p>` : ''}
                          ${edu.location ? `<p>${edu.location}</p>` : ''}
                        </div>
                      </div>
                      ${edu.description ? `<p class="text-gray-700 text-sm mt-2">${edu.description}</p>` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Right Column -->
          <div class="space-y-8">
            <!-- Skills -->
            ${skills && skills.length > 0 ? `
              <div class="bg-white/70 rounded-lg p-6">
                <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div class="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded"></div>
                  Skills
                </h2>
                <div class="flex flex-wrap gap-2">
                  ${skills.map(skill => `
                    <span class="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">${skill}</span>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `
  }

  /**
   * Fallback PDF generation using browser's print functionality
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {Promise<Blob>} - PDF blob
   */
  async generateFallbackPDF(resumeData, theme) {
    const htmlContent = this.generateHTML(resumeData, theme)
    
    // Create a temporary iframe to render the HTML
    const iframe = document.createElement('iframe')
    iframe.style.position = 'absolute'
    iframe.style.left = '-9999px'
    iframe.style.top = '-9999px'
    iframe.style.width = '1200px'
    iframe.style.height = '1600px'
    
    document.body.appendChild(iframe)
    
    return new Promise((resolve, reject) => {
      iframe.onload = () => {
        try {
          // Use browser's print functionality
          iframe.contentWindow.print()
          
          // Create a simple text-based PDF as fallback
          const textContent = this.generateTextContent(resumeData, theme)
          const blob = new Blob([textContent], { type: 'text/plain' })
          resolve(blob)
        } catch (error) {
          reject(error)
        } finally {
          document.body.removeChild(iframe)
        }
      }
      
      iframe.srcdoc = htmlContent
    })
  }

  /**
   * Generate plain text content as fallback
   * @param {Object} resumeData - The resume data object
   * @param {string} theme - The template theme to use
   * @returns {string} - Plain text content
   */
  generateTextContent(resumeData, theme) {
    const { personal, experience, education, skills } = resumeData

    const formatDate = (dateString) => {
      if (!dateString) return ""
      const date = new Date(dateString)
      return date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    }

    let content = `${personal.firstName} ${personal.lastName}\n`
    content += `${personal.email || ''} | ${personal.phone || ''} | ${personal.location || ''}\n`
    if (personal.website) content += `Website: ${personal.website}\n`
    if (personal.linkedin) content += `LinkedIn: ${personal.linkedin}\n`
    content += '\n'

    if (personal.summary) {
      content += `PROFESSIONAL SUMMARY\n`
      content += `${personal.summary}\n\n`
    }

    if (experience && experience.length > 0) {
      content += `PROFESSIONAL EXPERIENCE\n`
      experience.forEach(exp => {
        content += `${exp.jobTitle} at ${exp.company}\n`
        content += `${formatDate(exp.startDate)} - ${exp.current ? "Present" : formatDate(exp.endDate)}\n`
        if (exp.location) content += `${exp.location}\n`
        if (exp.description) content += `${exp.description}\n`
        content += '\n'
      })
    }

    if (education && education.length > 0) {
      content += `EDUCATION\n`
      education.forEach(edu => {
        content += `${edu.degree} from ${edu.school}\n`
        if (edu.graduationDate) content += `Graduated: ${formatDate(edu.graduationDate)}\n`
        if (edu.gpa) content += `GPA: ${edu.gpa}\n`
        if (edu.description) content += `${edu.description}\n`
        content += '\n'
      })
    }

    if (skills && skills.length > 0) {
      content += `SKILLS\n`
      content += `${skills.join(', ')}\n`
    }

    return content
  }
}

export default new PDFGenerator()
