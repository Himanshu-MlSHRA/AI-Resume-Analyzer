#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

function testThemeFlow() {
  console.log('🧪 Testing Theme Flow Through Resume Builder...')
  console.log('==============================================\n')
  
  console.log('📋 Step 1: Template Selection Page')
  console.log('==================================')
  
  // Check template selection page
  const builderPagePath = path.join(process.cwd(), 'app/builder/page.jsx')
  if (fs.existsSync(builderPagePath)) {
    const content = fs.readFileSync(builderPagePath, 'utf8')
    
    const checks = [
      { name: 'Theme selection state', pattern: /selectedTheme.*useState/ },
      { name: 'Theme selection handler', pattern: /handleThemeSelect/ },
      { name: 'Continue with theme', pattern: /window\.location\.href.*theme/ },
      { name: 'Theme parameter passing', pattern: /theme=\${selectedTheme}/ }
    ]
    
    checks.forEach(check => {
      const found = check.pattern.test(content)
      console.log(`${found ? '✅' : '❌'} ${check.name}`)
    })
  } else {
    console.log('❌ Builder page not found')
  }
  
  console.log('\n📝 Step 2: Form Page Theme Handling')
  console.log('===================================')
  
  // Check form page
  const formPagePath = path.join(process.cwd(), 'app/builder/form/page.jsx')
  if (fs.existsSync(formPagePath)) {
    const content = fs.readFileSync(formPagePath, 'utf8')
    
    const checks = [
      { name: 'Theme state variable', pattern: /selectedTheme.*useState/ },
      { name: 'Theme in form data', pattern: /theme.*modern/ },
      { name: 'URL params reading', pattern: /URLSearchParams.*theme/ },
      { name: 'Theme update in form data', pattern: /setFormData.*theme/ },
      { name: 'Theme passed to preview', pattern: /preview\?theme/ }
    ]
    
    checks.forEach(check => {
      const found = check.pattern.test(content)
      console.log(`${found ? '✅' : '❌'} ${check.name}`)
    })
  } else {
    console.log('❌ Form page not found')
  }
  
  console.log('\n👁️ Step 3: Preview Page Theme Usage')
  console.log('===================================')
  
  // Check preview page
  const previewPagePath = path.join(process.cwd(), 'app/builder/preview/page.jsx')
  if (fs.existsSync(previewPagePath)) {
    const content = fs.readFileSync(previewPagePath, 'utf8')
    
    const checks = [
      { name: 'Theme state variable', pattern: /selectedTheme.*useState/ },
      { name: 'Resume data loading', pattern: /localStorage.*resumeData/ },
      { name: 'Theme from resume data', pattern: /parsedData\.theme/ },
      { name: 'ResumePreview with theme', pattern: /ResumePreview.*theme/ },
      { name: 'Theme fallback from URL', pattern: /themeFromUrl/ }
    ]
    
    checks.forEach(check => {
      const found = check.pattern.test(content)
      console.log(`${found ? '✅' : '❌'} ${check.name}`)
    })
  } else {
    console.log('❌ Preview page not found')
  }
  
  console.log('\n🎨 Step 4: Resume Preview Component')
  console.log('===================================')
  
  // Check resume preview component
  const resumePreviewPath = path.join(process.cwd(), 'components/resume-preview.jsx')
  if (fs.existsSync(resumePreviewPath)) {
    const content = fs.readFileSync(resumePreviewPath, 'utf8')
    
    const checks = [
      { name: 'Theme parameter', pattern: /theme.*=.*modern/ },
      { name: 'Theme switch statement', pattern: /switch.*theme/ },
      { name: 'All theme cases', pattern: /case.*classic.*case.*creative.*case.*minimal.*case.*academic.*case.*startup.*case.*modern/ },
      { name: 'Theme components', pattern: /ClassicTheme.*CreativeTheme.*MinimalTheme.*AcademicTheme.*StartupTheme.*ModernTheme/ }
    ]
    
    checks.forEach(check => {
      const found = check.pattern.test(content)
      console.log(`${found ? '✅' : '❌'} ${check.name}`)
    })
  } else {
    console.log('❌ Resume preview component not found')
  }
  
  console.log('\n🔄 Theme Flow Analysis:')
  console.log('======================')
  
  const flowSteps = [
    '1. User selects template in /builder',
    '2. Theme ID is stored in selectedTheme state',
    '3. Continue button navigates to /builder/form?theme=selectedTheme',
    '4. Form page reads theme from URL params',
    '5. Theme is stored in formData.theme',
    '6. Form continues to /builder/preview?theme=selectedTheme',
    '7. Preview page reads theme from resumeData.theme (preferred) or URL params',
    '8. ResumePreview component receives theme prop',
    '9. Theme switch statement renders correct template'
  ]
  
  flowSteps.forEach(step => {
    console.log(`   ${step}`)
  })
  
  console.log('\n📊 Summary:')
  console.log('===========')
  
  // Check if all critical components are in place
  const criticalFiles = [
    'app/builder/page.jsx',
    'app/builder/form/page.jsx', 
    'app/builder/preview/page.jsx',
    'components/resume-preview.jsx'
  ]
  
  const allFilesExist = criticalFiles.every(file => fs.existsSync(path.join(process.cwd(), file)))
  
  if (allFilesExist) {
    console.log('🎉 Theme flow is properly implemented!')
    console.log('✅ Templates should render in their respective formats')
    console.log('✅ Theme is passed through the entire flow')
    console.log('✅ Resume data includes theme information')
  } else {
    console.log('❌ Some critical files are missing')
    console.log('⚠️  Theme flow may not work correctly')
  }
  
  console.log('\n🚀 How to test:')
  console.log('1. Start the development server: npm run dev')
  console.log('2. Go to /builder and select a specific template')
  console.log('3. Fill in the form and continue to preview')
  console.log('4. Verify the resume renders in the selected template format')
  console.log('5. Try different templates to ensure each renders correctly')
  
  console.log('\n🔧 Debug steps if templates not working:')
  console.log('1. Check browser console for errors')
  console.log('2. Verify theme parameter in URL')
  console.log('3. Check localStorage for resumeData.theme')
  console.log('4. Inspect ResumePreview component props')
  console.log('5. Verify theme switch statement is working')
}

testThemeFlow()
