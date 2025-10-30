# Resume Builder & AI Analyzer

A professional resume builder with AI-powered analysis and suggestions.

## Features

- **Landing Page**: Professional introduction with feature highlights
- **Theme Selection**: Choose from 6 different resume templates
- **Resume Builder**: Comprehensive form with sections for personal info, experience, education, and skills
- **Live Preview**: Real-time preview of your resume as you build it
- **Authentication**: Secure sign-in/sign-up system
- **AI Analysis**: Intelligent resume analysis with actionable feedback

## AI Analysis Setup

This application supports multiple AI providers for resume analysis. You need to add one of the following API keys to your environment variables:

### Option 1: OpenAI (Recommended)
\`\`\`bash
OPENAI_API_KEY=your_openai_api_key_here
\`\`\`
- Get your API key from: https://platform.openai.com/api-keys
- Uses GPT-4o-mini model for cost-effective analysis

### Option 2: Google Gemini
\`\`\`bash
GEMINI_API_KEY=your_gemini_api_key_here
\`\`\`
- Get your API key from: https://aistudio.google.com/app/apikey
- Uses Gemini 1.5 Flash model

### Option 3: Anthropic Claude
\`\`\`bash
ANTHROPIC_API_KEY=your_anthropic_api_key_here
\`\`\`
- Get your API key from: https://console.anthropic.com/
- Uses Claude 3 Haiku model

## Environment Variables

Add your chosen API key to your `.env.local` file:

\`\`\`bash
# Choose ONE of the following:
OPENAI_API_KEY=sk-your-openai-key-here
# OR
GEMINI_API_KEY=your-gemini-key-here
# OR
ANTHROPIC_API_KEY=your-anthropic-key-here
\`\`\`

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Add your AI API key to `.env.local`
4. Run the development server: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

## AI Analysis Features

The AI analysis provides:
- **Overall Score**: Comprehensive resume rating (0-100)
- **Grammar Analysis**: Writing quality and consistency
- **Content Analysis**: Completeness and relevance
- **Formatting Analysis**: Structure and presentation
- **Keywords Analysis**: Industry relevance and ATS optimization
- **Impact Analysis**: Achievement focus and action verbs
- **Actionable Suggestions**: Specific improvements for each section

## Fallback Behavior

If no API key is configured or the AI service is unavailable, the application will fall back to a mock analysis system to ensure functionality is maintained.
