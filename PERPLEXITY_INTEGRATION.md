# Perplexity API Integration

This document explains the Perplexity API integration that enhances the resume analysis with real-time research capabilities.

## 🚀 Features

### 1. **Weak Point Enhancement**
- Users can input weak resume points (e.g., "Responsible for managing social media")
- Perplexity researches current best practices and industry standards
- Provides 3-5 enhanced versions with specific metrics and keywords
- Suggests industry-specific terminology and action verbs

### 2. **Industry Trends Research**
- Real-time research on job market trends
- Current in-demand skills for specific roles
- Industry-specific KPIs and metrics
- Recent developments and technologies
- Salary benchmarks and career progression paths

## 🔧 Setup

### 1. Get Perplexity API Key
1. Visit [Perplexity AI Settings](https://www.perplexity.ai/settings/api)
2. Create an account or sign in
3. Generate a new API key
4. Copy the key (starts with `pplx-`)

### 2. Configure Environment
```bash
# Run the setup script
npm run setup-perplexity

# Or manually add to .env.local
PERPLEXITY_API_KEY=pplx-your-api-key-here
```

### 3. Restart Development Server
```bash
npm run dev
```

## 📁 File Structure

```
lib/
├── perplexity.js              # Perplexity API service
app/api/
├── enhance-resume/
│   └── route.js              # API endpoint for research
components/
├── ai-analysis.jsx           # Enhanced with research tab
scripts/
├── setup-perplexity.js       # Setup configuration script
```

## 🔌 API Endpoints

### POST `/api/enhance-resume`

**Headers:**
```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "weakPoint": "Responsible for managing social media",
  "jobTitle": "Social Media Manager",
  "industry": "Marketing",
  "researchType": "enhance" // or "trends"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analysis": "Why the current point is weak...",
    "enhancedVersions": "3-5 improved versions...",
    "keyMetrics": "Specific numbers/percentages...",
    "industryKeywords": "Important terms to use...",
    "actionVerbs": "Powerful verbs for this role..."
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🎯 Usage Examples

### 1. Enhance Weak Resume Point
```javascript
// User enters: "Responsible for managing social media"
// Perplexity researches current best practices
// Returns enhanced versions like:
// "Increased social media engagement by 45% through strategic content planning and community management"
// "Grew Instagram following by 12K+ followers using data-driven content strategies"
```

### 2. Research Industry Trends
```javascript
// For "Software Engineer" role in "Technology" industry
// Returns:
// - In-demand skills: AI/ML, Cloud Computing, DevOps
// - Key metrics: Code coverage, deployment frequency, system uptime
// - Recent developments: AI integration, microservices, containerization
```

## 🔄 Workflow

1. **User Analysis**: User runs AI analysis on their resume
2. **Identify Weak Points**: AI identifies areas for improvement
3. **Research Enhancement**: User enters weak points for research
4. **Real-time Research**: Perplexity searches current data
5. **Enhanced Suggestions**: User gets data-driven improvements
6. **Apply Changes**: User updates resume with suggestions

## 🛠️ Technical Details

### Perplexity Service Class
- `enhanceResumePoint()`: Research and enhance specific points
- `researchIndustryTrends()`: Get current market insights
- `isAvailable()`: Check if API key is configured
- Error handling and fallback mechanisms

### AI Analysis Component
- New "Research & Enhance" tab
- Two research modes: Point Enhancement and Industry Trends
- Real-time loading states and error handling
- Formatted results display with actionable insights

## 🔒 Security

- API key stored in environment variables
- JWT authentication required for research endpoints
- Rate limiting and error handling
- No sensitive data stored in client

## 🚨 Error Handling

- **API Key Missing**: Graceful fallback with setup instructions
- **Rate Limiting**: User-friendly error messages
- **Network Issues**: Retry mechanisms and fallbacks
- **Invalid Requests**: Clear validation messages

## 📊 Benefits

### For Users
- **Current Data**: Always up-to-date industry insights
- **Specific Metrics**: Real numbers and percentages to include
- **Industry Keywords**: ATS-friendly terminology
- **Action Verbs**: Powerful language for impact

### For the Platform
- **Competitive Advantage**: Unique real-time research feature
- **User Engagement**: Interactive enhancement tools
- **Premium Feature**: Can be monetized as advanced feature
- **Data-Driven**: Evidence-based suggestions

## 🔮 Future Enhancements

1. **Bulk Enhancement**: Research multiple points at once
2. **Industry-Specific Models**: Tailored research for different sectors
3. **Historical Trends**: Track changes over time
4. **Integration with Job Boards**: Real job posting analysis
5. **Custom Research Queries**: User-defined research topics

## 🐛 Troubleshooting

### Common Issues

1. **"Research enhancement feature is not available"**
   - Check if `PERPLEXITY_API_KEY` is set in `.env.local`
   - Restart the development server

2. **"Authentication required"**
   - User must be signed in to use research features
   - Check JWT token in localStorage

3. **"Research failed"**
   - Check API key validity
   - Verify network connection
   - Check Perplexity API status

### Debug Mode
```javascript
// Enable debug logging
console.log('Perplexity API Key:', process.env.PERPLEXITY_API_KEY ? 'Set' : 'Missing')
```

## 📈 Monitoring

- Track research requests and success rates
- Monitor API usage and costs
- User engagement with research features
- Popular research topics and industries

---

**Ready to enhance resume analysis with real-time research! 🚀**
