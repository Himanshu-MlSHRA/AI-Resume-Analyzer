import mongoose from 'mongoose'

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  },
  title: {
    type: String,
    required: [true, 'Resume title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
    default: 'My Resume'
  },
  theme: {
    type: String,
    enum: ['classic', 'creative', 'minimal', 'modern', 'executive', 'academic', 'startup'],
    default: 'modern'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  personal: {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    website: {
      type: String,
      trim: true
    },
    linkedin: {
      type: String,
      trim: true
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [500, 'Summary cannot exceed 500 characters']
    },
    photo: {
      type: String,
      trim: true
    }
  },
  experience: [{
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true
    },
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    startDate: {
      type: String,
      required: [true, 'Start date is required']
    },
    endDate: {
      type: String,
      default: null
    },
    current: {
      type: Boolean,
      default: false
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    }
  }],
  education: [{
    degree: {
      type: String,
      required: [true, 'Degree is required'],
      trim: true
    },
    school: {
      type: String,
      required: [true, 'School is required'],
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    graduationDate: {
      type: String,
      trim: true
    },
    gpa: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    }
  }],
  skills: [{
    type: String,
    trim: true
  }],
  projects: [{
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    technologies: [{
      type: String,
      trim: true
    }],
    link: {
      type: String,
      trim: true
    },
    github: {
      type: String,
      trim: true
    }
  }],
  customSections: [{
    title: {
      type: String,
      required: [true, 'Section title is required'],
      trim: true
    },
    content: {
      type: String,
      required: [true, 'Section content is required'],
      trim: true
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  metadata: {
    lastModified: {
      type: Date,
      default: Date.now
    },
    version: {
      type: Number,
      default: 1
    },
    wordCount: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
})

// Indexes for better performance
resumeSchema.index({ userId: 1, createdAt: -1 })
resumeSchema.index({ userId: 1, isDefault: 1 })
resumeSchema.index({ isPublic: 1, createdAt: -1 })
resumeSchema.index({ userId: 1, status: 1, updatedAt: -1 })

// Virtual for full name
resumeSchema.virtual('fullName').get(function() {
  return `${this.personal.firstName} ${this.personal.lastName}`
})

// Update lastModified on save
resumeSchema.pre('save', function(next) {
  this.metadata.lastModified = new Date()
  this.metadata.version += 1
  
  // Calculate word count
  let wordCount = 0
  if (this.personal.summary) wordCount += this.personal.summary.split(' ').length
  this.experience.forEach(exp => {
    if (exp.description) wordCount += exp.description.split(' ').length
  })
  this.education.forEach(edu => {
    if (edu.description) wordCount += edu.description.split(' ').length
  })
  this.projects.forEach(proj => {
    if (proj.description) wordCount += proj.description.split(' ').length
  })
  this.customSections.forEach(section => {
    if (section.content) wordCount += section.content.split(' ').length
  })
  
  this.metadata.wordCount = wordCount
  next()
})

// Static method to find user's default resume
resumeSchema.statics.findDefaultByUserId = function(userId) {
  return this.findOne({ userId, isDefault: true })
}

// Static method to find user's resumes
resumeSchema.statics.findByUserId = function(userId) {
  return this.find({ userId }).sort({ createdAt: -1 })
}

export default mongoose.models.Resume || mongoose.model('Resume', resumeSchema)
