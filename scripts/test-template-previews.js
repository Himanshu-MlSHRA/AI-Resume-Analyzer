#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

function testTemplatePreviews() {
  console.log('🧪 Testing Template Preview Images...')
  console.log('====================================\n')
  
  const publicDir = path.join(process.cwd(), 'public')
  const templateImages = [
    'classic-executive-resume-template-with-traditional.jpg',
    'creative.jpg',
    'minimal-clean-resume-template-with-simple-layout.jpg',
    'modern-professional-resume-template-with-clean-typ.jpg',
    'academic-scholar-resume-template-with-detailed-sec.jpg',
    'startup-ready-resume-template-with-modern-design.jpg'
  ]
  
  console.log('📁 Checking template preview images in /public folder...\n')
  
  let allImagesExist = true
  
  templateImages.forEach((imageName, index) => {
    const imagePath = path.join(publicDir, imageName)
    const exists = fs.existsSync(imagePath)
    
    if (exists) {
      const stats = fs.statSync(imagePath)
      const sizeKB = Math.round(stats.size / 1024)
      console.log(`✅ ${imageName} (${sizeKB} KB)`)
    } else {
      console.log(`❌ ${imageName} - NOT FOUND`)
      allImagesExist = false
    }
  })
  
  console.log('\n📋 Template Configuration Check:')
  console.log('================================')
  
  const themeConfig = [
    { id: 'classic', name: 'Classic Executive', image: 'classic-executive-resume-template-with-traditional.jpg' },
    { id: 'creative', name: 'Creative Designer', image: 'creative.jpg' },
    { id: 'minimal', name: 'Minimal Clean', image: 'minimal-clean-resume-template-with-simple-layout.jpg' },
    { id: 'modern', name: 'Modern Professional', image: 'modern-professional-resume-template-with-clean-typ.jpg' },
    { id: 'academic', name: 'Academic Scholar', image: 'academic-scholar-resume-template-with-detailed-sec.jpg' },
    { id: 'startup', name: 'Startup Ready', image: 'startup-ready-resume-template-with-modern-design.jpg' }
  ]
  
  themeConfig.forEach((theme, index) => {
    const imagePath = path.join(publicDir, theme.image)
    const exists = fs.existsSync(imagePath)
    console.log(`${exists ? '✅' : '❌'} ${theme.name} -> ${theme.image}`)
  })
  
  console.log('\n📊 Summary:')
  console.log('===========')
  
  if (allImagesExist) {
    console.log('🎉 All template preview images are present!')
    console.log('✅ Template previews should display correctly in the UI')
    console.log('✅ Users can see actual resume template previews')
  } else {
    console.log('❌ Some template preview images are missing')
    console.log('⚠️  Template previews may show placeholder images')
  }
  
  console.log('\n🚀 Next Steps:')
  console.log('1. Start the development server: npm run dev')
  console.log('2. Navigate to /builder to see template previews')
  console.log('3. Verify all 6 templates show their preview images')
}

testTemplatePreviews()
