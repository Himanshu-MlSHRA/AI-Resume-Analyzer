#!/usr/bin/env node

/**
 * MongoDB Setup Script
 * This script helps set up the MongoDB database for the Resume Builder application
 */

const { MongoClient } = require('mongodb')

// Configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resume-builder'
const DB_NAME = 'resume-builder'

async function setupDatabase() {
  const client = new MongoClient(MONGODB_URI)
  
  try {
    console.log('🔌 Connecting to MongoDB...')
    await client.connect()
    console.log('✅ Connected to MongoDB successfully!')
    
    const db = client.db(DB_NAME)
    
    // Create collections with validation
    console.log('📁 Creating collections...')
    
    // Users collection
    try {
      await db.createCollection('users', {
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['firstName', 'lastName', 'email', 'password'],
            properties: {
              firstName: {
                bsonType: 'string',
                minLength: 1,
                maxLength: 50
              },
              lastName: {
                bsonType: 'string',
                minLength: 1,
                maxLength: 50
              },
              email: {
                bsonType: 'string',
                pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
              },
              password: {
                bsonType: 'string',
                minLength: 6
              }
            }
          }
        }
      })
      console.log('✅ Users collection created')
    } catch (error) {
      if (error.code === 48) {
        console.log('ℹ️  Users collection already exists')
      } else {
        console.error('❌ Error creating users collection:', error.message)
      }
    }
    
    // Resumes collection
    try {
      await db.createCollection('resumes', {
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['userId', 'personal'],
            properties: {
              userId: {
                bsonType: 'objectId'
              },
              title: {
                bsonType: 'string',
                maxLength: 100
              },
              theme: {
                enum: ['classic', 'creative', 'minimal', 'modern', 'executive', 'academic']
              },
              personal: {
                bsonType: 'object',
                required: ['firstName', 'lastName', 'email'],
                properties: {
                  firstName: { bsonType: 'string' },
                  lastName: { bsonType: 'string' },
                  email: { bsonType: 'string' }
                }
              }
            }
          }
        }
      })
      console.log('✅ Resumes collection created')
    } catch (error) {
      if (error.code === 48) {
        console.log('ℹ️  Resumes collection already exists')
      } else {
        console.error('❌ Error creating resumes collection:', error.message)
      }
    }
    
    // Create indexes for better performance
    console.log('📊 Creating indexes...')
    
    // Users indexes
    try {
      await db.collection('users').createIndex({ email: 1 }, { unique: true })
      await db.collection('users').createIndex({ createdAt: -1 })
      console.log('✅ Users indexes created')
    } catch (error) {
      console.log('ℹ️  Users indexes may already exist')
    }
    
    // Resumes indexes
    try {
      await db.collection('resumes').createIndex({ userId: 1, createdAt: -1 })
      await db.collection('resumes').createIndex({ userId: 1, isDefault: 1 })
      await db.collection('resumes').createIndex({ isPublic: 1, createdAt: -1 })
      console.log('✅ Resumes indexes created')
    } catch (error) {
      console.log('ℹ️  Resumes indexes may already exist')
    }
    
    // Test the setup
    console.log('🧪 Testing database setup...')
    
    const userCount = await db.collection('users').countDocuments()
    const resumeCount = await db.collection('resumes').countDocuments()
    
    console.log(`📈 Current stats:`)
    console.log(`   - Users: ${userCount}`)
    console.log(`   - Resumes: ${resumeCount}`)
    
    console.log('🎉 Database setup completed successfully!')
    console.log('')
    console.log('Next steps:')
    console.log('1. Start your application: npm run dev')
    console.log('2. Create a user account at: http://localhost:3000/auth/signup')
    console.log('3. Start building resumes!')
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message)
    console.log('')
    console.log('Troubleshooting:')
    console.log('1. Make sure MongoDB is running')
    console.log('2. Check your MONGODB_URI in .env.local')
    console.log('3. Verify MongoDB connection permissions')
    process.exit(1)
  } finally {
    await client.close()
  }
}

// Run the setup
if (require.main === module) {
  setupDatabase()
}

module.exports = { setupDatabase }
