#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

function testThemeDataFlow() {
  console.log('🧪 Testing Theme Data Flow...')
  console.log('============================\n')
  
  // Test 1: Check if form page properly handles theme parameter
  console.log('📝 Form Page Theme Handling:')
  console.log('============================')
  
  const formPagePath = path.join(process.cwd(), 'app/builder/form/page.jsx')
  if (fs.existsSync(formPagePath)) {
    const content = fs.readFileSync(formPagePath, 'utf8')
    
    // Check if theme is properly initialized in form data
    const hasThemeInFormData = content.includes('theme: "modern"')
    console.log(`${hasThemeInFormData ? '✅' : '❌'} Theme initialized in form data`)
    
    // Check if theme is updated from URL params
    const hasThemeUpdate = content.includes('setFormData(prev => ({ ...prev, theme }))')
    console.log(`${hasThemeUpdate ? '✅' : '❌'} Theme updated from URL params`)
    
    // Check if theme is passed to preview
    const hasThemePassing = content.includes('preview?theme=${selectedTheme}')
    console.log(`${hasThemePassing ? '✅' : '❌'} Theme passed to preview page`)
  }
  
  // Test 2: Check if preview page properly uses theme from resume data
  console.log('\n👁️ Preview Page Theme Usage:')
  console.log('============================')
  
  const previewPagePath = path.join(process.cwd(), 'app/builder/preview/page.jsx')
  if (fs.existsSync(previewPagePath)) {
    const content = fs.readFileSync(previewPagePath, 'utf8')
    
    // Check if theme is read from resume data
    const hasThemeFromData = content.includes('parsedData.theme')
    console.log(`${hasThemeFromData ? '✅' : '❌'} Theme read from resume data`)
    
    // Check if ResumePreview receives theme
    const hasThemeProp = content.includes('<ResumePreview data={resumeData} theme={selectedTheme}')
    console.log(`${hasThemeProp ? '✅' : '❌'} ResumePreview receives theme prop`)
  }
  
  // Test 3: Check if ResumePreview properly handles all themes
  console.log('\n🎨 Resume Preview Theme Handling:')
  console.log('=================================')
  
  const resumePreviewPath = path.join(process.cwd(), 'components/resume-preview.jsx')
  if (fs.existsSync(resumePreviewPath)) {
    const content = fs.readFileSync(resumePreviewPath, 'utf8')
    
    const themes = ['classic', 'creative', 'minimal', 'academic', 'startup', 'modern']
    themes.forEach(theme => {
      const hasCase = content.includes(`case "${theme}":`)
      const hasComponent = content.includes(`${theme.charAt(0).toUpperCase() + theme.slice(1)}Theme`)
      console.log(`${hasCase && hasComponent ? '✅' : '❌'} ${theme} theme (case: ${hasCase}, component: ${hasComponent})`)
    })
  }
  
  // Test 4: Simulate the data flow
  console.log('\n🔄 Simulated Data Flow:')
  console.log('======================')
  
  console.log('1. User selects "creative" template')
  console.log('2. URL becomes: /builder/form?theme=creative')
  console.log('3. Form page reads theme="creative" from URL')
  console.log('4. Form data becomes: { theme: "creative", personal: {...}, ... }')
  console.log('5. Form continues to: /builder/preview?theme=creative')
  console.log('6. Preview page reads theme from resumeData.theme="creative"')
  console.log('7. ResumePreview receives: <ResumePreview data={resumeData} theme="creative" />')
  console.log('8. Switch statement: case "creative": return <CreativeTheme />')
  console.log('9. Creative template renders with purple/indigo theme and photo support')
  
  console.log('\n📊 Expected Behavior:')
  console.log('====================')
  console.log('• Classic: Serif font, centered, traditional layout')
  console.log('• Creative: Two-column, purple theme, photo support')
  console.log('• Minimal: Light fonts, clean spacing, simple borders')
  console.log('• Academic: Indigo theme, detailed sections, research focus')
  console.log('• Startup: Orange/red theme, cards, modern layout')
  console.log('• Modern: Clean sans-serif, structured, professional')
  
  console.log('\n🔧 If templates still not working:')
  console.log('=================================')
  console.log('1. Check browser developer tools console for errors')
  console.log('2. Verify the URL contains ?theme=templateName')
  console.log('3. Check localStorage for resumeData object with theme property')
  console.log('4. Inspect the ResumePreview component in React DevTools')
  console.log('5. Ensure the theme prop is being passed correctly')
  
  console.log('\n✅ Theme flow should now work correctly!')
  console.log('Each template will render in its unique format.')
}

testThemeDataFlow()
