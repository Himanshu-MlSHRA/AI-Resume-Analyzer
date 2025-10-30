#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Setting up Resume Builder environment...\n');

// Check if .env.local already exists
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  console.log('⚠️  .env.local already exists. Skipping creation.');
  console.log('   If you want to reset it, delete .env.local and run this script again.\n');
} else {
  // Create .env.local from template
  const templatePath = path.join(process.cwd(), 'env.template');
  if (fs.existsSync(templatePath)) {
    const template = fs.readFileSync(templatePath, 'utf8');
    fs.writeFileSync(envPath, template);
    console.log('✅ Created .env.local from template');
  } else {
    // Create basic .env.local
    const basicEnv = `# Resume Builder Environment Variables

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/resume-builder

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-${Math.random().toString(36).substring(2, 15)}
JWT_EXPIRES_IN=7d

# App Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-change-this-in-production-${Math.random().toString(36).substring(2, 15)}
`;
    fs.writeFileSync(envPath, basicEnv);
    console.log('✅ Created basic .env.local');
  }
}

// Check for MongoDB
console.log('\n📊 Checking MongoDB connection...');
console.log('   Make sure MongoDB is running on your system.');
console.log('   Default connection: mongodb://localhost:27017/resume-builder');

// Check Node.js version
const nodeVersion = process.version;
console.log(`\n🟢 Node.js version: ${nodeVersion}`);

// Check if required packages are installed
console.log('\n📦 Checking dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
  
  const requiredPackages = ['next', 'react', 'mongodb', 'mongoose', 'jsonwebtoken', 'bcryptjs'];
  const missingPackages = requiredPackages.filter(pkg => !dependencies[pkg]);
  
  if (missingPackages.length === 0) {
    console.log('✅ All required packages are installed');
  } else {
    console.log('❌ Missing packages:', missingPackages.join(', '));
    console.log('   Run: npm install');
  }
} catch (error) {
  console.log('❌ Could not read package.json');
}

console.log('\n🚀 Next steps:');
console.log('   1. Make sure MongoDB is running');
console.log('   2. Run: npm run dev');
console.log('   3. Visit: http://localhost:3000');
console.log('   4. For debugging auth issues, visit: http://localhost:3000/debug-auth');
console.log('\n✨ Setup complete!');
