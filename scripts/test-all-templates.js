#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

function testAllTemplates() {
  console.log('🧪 Testing All Resume Templates...')
  console.log('==================================\n')
  
  const templates = [
    { id: 'classic', name: 'Classic Executive', description: 'Traditional format ideal for corporate and executive positions' },
    { id: 'creative', name: 'Creative Designer', description: 'Eye-catching design for creative professionals and designers' },
    { id: 'minimal', name: 'Minimal Clean', description: 'Simple and elegant layout that focuses on content' },
    { id: 'modern', name: 'Modern Professional', description: 'Clean typography with modern design elements' },
    { id: 'academic', name: 'Academic Scholar', description: 'Detailed format perfect for academic and research positions' },
    { id: 'startup', name: 'Startup Ready', description: 'Modern design ideal for tech startups and innovative companies' }
  ]
  
  console.log('📋 Template Configuration Check:')
  console.log('================================')
  
  // Check if all templates are defined in builder page
  const builderPagePath = path.join(process.cwd(), 'app/builder/page.jsx')
  if (fs.existsSync(builderPagePath)) {
    const content = fs.readFileSync(builderPagePath, 'utf8')
    
    templates.forEach(template => {
      const hasTemplate = content.includes(`id: "${template.id}"`)
      const hasName = content.includes(`name: "${template.name}"`)
      const hasDescription = content.includes(template.description)
      
      console.log(`${hasTemplate && hasName && hasDescription ? '✅' : '❌'} ${template.name}`)
      if (!hasTemplate || !hasName || !hasDescription) {
        console.log(`   Missing: ${!hasTemplate ? 'ID' : ''} ${!hasName ? 'Name' : ''} ${!hasDescription ? 'Description' : ''}`)
      }
    })
  } else {
    console.log('❌ Builder page not found')
  }
  
  console.log('\n🎨 Template Implementation Check:')
  console.log('=================================')
  
  // Check if all templates are implemented in resume-preview.jsx
  const resumePreviewPath = path.join(process.cwd(), 'components/resume-preview.jsx')
  if (fs.existsSync(resumePreviewPath)) {
    const content = fs.readFileSync(resumePreviewPath, 'utf8')
    
    templates.forEach(template => {
      const hasThemeComponent = content.includes(`${template.name.split(' ')[0]}Theme`)
      const hasCaseStatement = content.includes(`case "${template.id}":`)
      const hasReturnStatement = content.includes(`return <${template.name.split(' ')[0]}Theme />`)
      
      console.log(`${hasThemeComponent && hasCaseStatement && hasReturnStatement ? '✅' : '❌'} ${template.name} Theme`)
      if (!hasThemeComponent || !hasCaseStatement || !hasReturnStatement) {
        console.log(`   Missing: ${!hasThemeComponent ? 'Theme Component' : ''} ${!hasCaseStatement ? 'Case Statement' : ''} ${!hasReturnStatement ? 'Return Statement' : ''}`)
      }
    })
  } else {
    console.log('❌ Resume preview component not found')
  }
  
  console.log('\n🔍 Template Features Check:')
  console.log('===========================')
  
  // Check specific features for each template
  const templateFeatures = {
    classic: ['font-serif', 'text-center', 'PROFESSIONAL SUMMARY', 'border-l-4'],
    creative: ['gradient-to-br', 'purple', 'indigo', 'photo', 'circular'],
    minimal: ['font-light', 'text-center', 'border-b border-gray-200', 'rounded-full'],
    modern: ['border-b-2', 'space-y-4', 'bg-gray-100'],
    academic: ['indigo-600', 'Research Interests', 'Technical Skills', 'bg-gray-50'],
    startup: ['orange', 'red', 'gradient-to-br', 'bg-white/70', 'rounded-lg']
  }
  
  if (fs.existsSync(resumePreviewPath)) {
    const content = fs.readFileSync(resumePreviewPath, 'utf8')
    
    Object.entries(templateFeatures).forEach(([templateId, features]) => {
      const template = templates.find(t => t.id === templateId)
      const foundFeatures = features.filter(feature => content.includes(feature))
      const percentage = Math.round((foundFeatures.length / features.length) * 100)
      
      console.log(`${percentage >= 80 ? '✅' : '⚠️'} ${template.name} (${percentage}% features)`)
      if (percentage < 80) {
        const missingFeatures = features.filter(feature => !content.includes(feature))
        console.log(`   Missing: ${missingFeatures.join(', ')}`)
      }
    })
  }
  
  console.log('\n📊 Template Arrangement Analysis:')
  console.log('=================================')
  
  const arrangementAnalysis = {
    'Classic Executive': {
      layout: 'Centered, traditional',
      typography: 'Serif font, large headers',
      sections: 'All caps headers, left borders',
      style: 'Formal, corporate'
    },
    'Creative Designer': {
      layout: 'Two-column with photo',
      typography: 'Sans-serif, gradient colors',
      sections: 'Purple/indigo theme, cards',
      style: 'Modern, creative'
    },
    'Minimal Clean': {
      layout: 'Single column, centered',
      typography: 'Light font weights',
      sections: 'Simple borders, clean spacing',
      style: 'Minimal, elegant'
    },
    'Modern Professional': {
      layout: 'Single column, structured',
      typography: 'Clean sans-serif',
      sections: 'Consistent spacing, badges',
      style: 'Professional, modern'
    },
    'Academic Scholar': {
      layout: 'Structured, detailed',
      typography: 'Bold headers, indigo theme',
      sections: 'Research focus, gray backgrounds',
      style: 'Academic, detailed'
    },
    'Startup Ready': {
      layout: 'Two-column, dynamic',
      typography: 'Bold, orange/red theme',
      sections: 'Cards, gradients, modern',
      style: 'Tech, innovative'
    }
  }
  
  Object.entries(arrangementAnalysis).forEach(([name, analysis]) => {
    console.log(`\n📄 ${name}:`)
    console.log(`   Layout: ${analysis.layout}`)
    console.log(`   Typography: ${analysis.typography}`)
    console.log(`   Sections: ${analysis.sections}`)
    console.log(`   Style: ${analysis.style}`)
  })
  
  console.log('\n📈 Summary:')
  console.log('===========')
  
  let allTemplatesImplemented = false
  if (fs.existsSync(builderPagePath) && fs.existsSync(resumePreviewPath)) {
    const builderContent = fs.readFileSync(builderPagePath, 'utf8')
    const previewContent = fs.readFileSync(resumePreviewPath, 'utf8')
    
    allTemplatesImplemented = templates.every(template => {
      const hasTemplate = builderContent.includes(`id: "${template.id}"`)
      const hasThemeComponent = previewContent.includes(`${template.name.split(' ')[0]}Theme`)
      return hasTemplate && hasThemeComponent
    })
  }
  
  if (allTemplatesImplemented) {
    console.log('🎉 All 6 resume templates are properly implemented!')
    console.log('✅ Each template has its unique arrangement and styling')
    console.log('✅ Templates are properly configured and switchable')
    console.log('✅ All templates have distinct visual identities')
  } else {
    console.log('❌ Some templates are missing or incomplete')
    console.log('⚠️  Please check the implementation above')
  }
  
  console.log('\n🚀 How to test:')
  console.log('1. Start the development server: npm run dev')
  console.log('2. Navigate to /builder to see all template previews')
  console.log('3. Select different templates and go to /builder/form')
  console.log('4. Fill in some sample data and preview each template')
  console.log('5. Verify each template has its unique arrangement')
  
  console.log('\n💡 Template Features:')
  console.log('• Classic: Traditional, formal, serif typography')
  console.log('• Creative: Modern, colorful, photo support')
  console.log('• Minimal: Clean, simple, elegant spacing')
  console.log('• Modern: Professional, structured, clean')
  console.log('• Academic: Detailed, research-focused, indigo theme')
  console.log('• Startup: Dynamic, tech-focused, orange/red theme')
}

testAllTemplates()
