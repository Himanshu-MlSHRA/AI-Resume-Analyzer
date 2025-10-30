"use client"

import { CheckCircle } from "lucide-react"

export function ThemePreview({ theme, isSelected, onSelect }) {
  return (
    <div
      className={`relative cursor-pointer transition-all duration-200 ${isSelected ? "scale-105" : "hover:scale-102"}`}
      onClick={onSelect}
    >
      <div
        className={`border-2 rounded-lg overflow-hidden ${
          isSelected ? "border-accent shadow-lg" : "border-border hover:border-accent/50"
        }`}
      >
        <img
          src={theme.preview || "/placeholder.svg"}
          alt={`${theme.name} preview`}
          className="w-full h-48 object-cover"
        />
        <div className="p-4 bg-card">
          <h3 className="font-semibold text-foreground mb-1">{theme.name}</h3>
          <p className="text-sm text-muted-foreground">{theme.description}</p>
        </div>
      </div>
      {isSelected && (
        <div className="absolute top-2 right-2 bg-accent text-accent-foreground rounded-full p-1">
          <CheckCircle className="h-4 w-4" />
        </div>
      )}
    </div>
  )
}
