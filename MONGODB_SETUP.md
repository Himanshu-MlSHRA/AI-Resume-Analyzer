# MongoDB Integration Setup Guide

This guide will help you set up MongoDB integration for your Resume Builder application.

## Prerequisites

1. **MongoDB Installation**: You need MongoDB installed on your system
2. **Node.js**: Version 16 or higher
3. **npm**: Package manager

## Step 1: Install MongoDB

### Option A: Local MongoDB Installation

#### Windows:
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the setup wizard
3. MongoDB will be installed in `C:\Program Files\MongoDB\Server\7.0\`
4. Add MongoDB to your PATH environment variable

#### macOS:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
```

#### Linux (Ubuntu/Debian):
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org
```

### Option B: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string

## Step 2: Start MongoDB

### Local MongoDB:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
mongod --config /usr/local/etc/mongod.conf
```

### Verify MongoDB is running:
```bash
# Connect to MongoDB shell
mongosh

# You should see: MongoDB shell version v7.0.x
```

## Step 3: Environment Configuration

Create a `.env.local` file in your project root:

```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/resume-builder

# For MongoDB Atlas, use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/resume-builder?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# AI API Keys (Optional)
# OPENAI_API_KEY=your_openai_api_key_here
# GEMINI_API_KEY=your_gemini_api_key_here
# ANTHROPIC_API_KEY=your_anthropic_api_key_here

# App Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-change-this-in-production
```

## Step 4: Database Setup

The application will automatically create the database and collections when you first use it. However, you can also create them manually:

```bash
# Connect to MongoDB
mongosh

# Create database
use resume-builder

# Create collections (optional - will be created automatically)
db.createCollection("users")
db.createCollection("resumes")

# Exit
exit
```

## Step 5: Test the Integration

1. **Start your application**:
   ```bash
   npm run dev
   ```

2. **Test user registration**:
   - Go to `http://localhost:3000/auth/signup`
   - Create a new account
   - Check MongoDB to see if user was created

3. **Test resume creation**:
   - Sign in to your account
   - Create a resume
   - Check MongoDB to see if resume was saved

## Step 6: Verify Database Connection

You can verify the connection by checking the MongoDB logs or using the MongoDB shell:

```bash
# Connect to MongoDB
mongosh

# Switch to your database
use resume-builder

# List collections
show collections

# Check users
db.users.find().pretty()

# Check resumes
db.resumes.find().pretty()
```

## API Endpoints

The following API endpoints are now available:

### Authentication:
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Resumes:
- `GET /api/resumes` - Get all user resumes
- `POST /api/resumes` - Create new resume
- `GET /api/resumes/[id]` - Get specific resume
- `PUT /api/resumes/[id]` - Update resume
- `DELETE /api/resumes/[id]` - Delete resume
- `GET /api/resumes/default` - Get default resume
- `POST /api/resumes/default` - Set default resume

## Database Schema

### Users Collection:
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  profilePicture: String,
  isEmailVerified: Boolean,
  preferences: {
    theme: String,
    notifications: Object
  },
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Resumes Collection:
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  title: String,
  theme: String,
  isPublic: Boolean,
  isDefault: Boolean,
  personal: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    location: String,
    website: String,
    linkedin: String,
    summary: String
  },
  experience: [Object],
  education: [Object],
  skills: {
    technical: [String],
    soft: [String],
    languages: [String]
  },
  projects: [Object],
  customSections: [Object],
  metadata: {
    lastModified: Date,
    version: Number,
    wordCount: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Troubleshooting

### Common Issues:

1. **Connection refused**:
   - Make sure MongoDB is running
   - Check if the port (27017) is correct
   - Verify firewall settings

2. **Authentication failed**:
   - Check your MongoDB URI
   - Verify username/password for Atlas
   - Ensure database permissions

3. **Database not found**:
   - The database will be created automatically on first use
   - Check if the connection string is correct

4. **CORS errors**:
   - Make sure you're using the correct API endpoints
   - Check if the server is running on the expected port

### Useful Commands:

```bash
# Check MongoDB status
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod

# View MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log

# Connect to specific database
mongosh resume-builder
```

## Security Considerations

1. **Change default JWT secret** in production
2. **Use environment variables** for sensitive data
3. **Enable MongoDB authentication** in production
4. **Use HTTPS** in production
5. **Implement rate limiting** for API endpoints
6. **Validate all inputs** on both client and server

## Production Deployment

For production deployment:

1. **Use MongoDB Atlas** or a managed MongoDB service
2. **Set up proper authentication** and authorization
3. **Use environment variables** for configuration
4. **Enable SSL/TLS** for database connections
5. **Set up monitoring** and logging
6. **Implement backup strategies**

## Support

If you encounter any issues:

1. Check the MongoDB logs
2. Verify your environment variables
3. Test the database connection manually
4. Check the browser console for errors
5. Review the API response codes

The integration is now complete and ready for use!
