"use client"

import dynamic from 'next/dynamic'
import { Suspense } from 'react'

// Dynamically import components that might cause hydration issues
export const DynamicAuthDebugger = dynamic(
  () => import('@/components/auth-debugger').then(mod => ({ default: mod.AuthDebugger })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)

export const DynamicAIAnalysis = dynamic(
  () => import('@/components/ai-analysis').then(mod => ({ default: mod.AIAnalysis })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)

export const DynamicSkillSuggestions = dynamic(
  () => import('@/components/skill-suggestions').then(mod => ({ default: mod.SkillSuggestions })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)

export const DynamicCareerInsights = dynamic(
  () => import('@/components/career-insights').then(mod => ({ default: mod.CareerInsights })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)

export const DynamicATSAnalyzer = dynamic(
  () => import('@/components/ats-analyzer').then(mod => ({ default: mod.ATSAnalyzer })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)

export const DynamicCareerPivotAnalyzer = dynamic(
  () => import('@/components/career-pivot-analyzer').then(mod => ({ default: mod.CareerPivotAnalyzer })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)

export const DynamicCompetitiveAnalysis = dynamic(
  () => import('@/components/competitive-analysis').then(mod => ({ default: mod.CompetitiveAnalysis })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
)
