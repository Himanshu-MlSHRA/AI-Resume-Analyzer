"use client"

import { DynamicAuthDebugger } from "@/components/dynamic-components"
import { Navigation } from "@/components/navigation"

export default function DebugAuthPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation showBackButton={true} backUrl="/" title="Auth Debug" />
      <div className="container mx-auto px-4 py-8">
        <DynamicAuthDebugger />
      </div>
    </div>
  )
}
