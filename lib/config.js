// Configuration file for the application
export const config = {
  // Database
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/resume-builder',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  
  // AI APIs
  ai: {
    openai: {
      apiKey: process.env.OPENAI_API_KEY
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY
    },
    anthropic: {
      apiKey: process.env.ANTHROPIC_API_KEY
    }
  },
  
  // App
  app: {
    url: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    secret: process.env.NEXTAUTH_SECRET || 'your-nextauth-secret-change-this-in-production'
  }
}

// Environment variables that need to be set
export const requiredEnvVars = [
  'MONGODB_URI',
  'JWT_SECRET'
]

// Check if all required environment variables are set
export function validateEnv() {
  const missing = requiredEnvVars.filter(envVar => !process.env[envVar])
  
  if (missing.length > 0) {
    console.warn(`Missing environment variables: ${missing.join(', ')}`)
    console.warn('Please create a .env.local file with the required variables')
    return false
  }
  
  return true
}
