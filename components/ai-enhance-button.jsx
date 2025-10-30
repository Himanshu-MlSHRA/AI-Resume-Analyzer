"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { AIStatementEnhancer } from "@/components/ai-statement-enhancer"
import { Sparkles } from "lucide-react"

export function AIEnhanceButton({ 
  text = "", 
  fieldType = "description", 
  context = {}, 
  onEnhance,
  placeholder = "Enter your text to enhance...",
  buttonText = "AI",
  buttonVariant = "outline",
  buttonSize = "sm"
}) {
  const [isOpen, setIsOpen] = useState(false)

  const handleEnhance = (enhancedText) => {
    if (onEnhance) {
      onEnhance(enhancedText)
    }
    setIsOpen(false)
  }

  const handleClose = () => {
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={buttonVariant} 
          size={buttonSize}
          className="gap-2"
        >
          <Sparkles className="h-3 w-3" />
          {buttonText}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            AI Statement Enhancer
          </DialogTitle>
        </DialogHeader>
        <AIStatementEnhancer
          initialText={text}
          fieldType={fieldType}
          context={context}
          onEnhance={handleEnhance}
          onClose={handleClose}
          placeholder={placeholder}
        />
      </DialogContent>
    </Dialog>
  )
}

// Inline AI button for text areas
export function InlineAIButton({ 
  text = "", 
  fieldType = "description", 
  context = {}, 
  onEnhance,
  className = ""
}) {
  const [isOpen, setIsOpen] = useState(false)

  const handleEnhance = (enhancedText) => {
    if (onEnhance) {
      onEnhance(enhancedText)
    }
    setIsOpen(false)
  }

  const handleClose = () => {
    setIsOpen(false)
  }

  return (
    <>
      <Button 
        variant="ghost" 
        size="sm"
        onClick={() => setIsOpen(true)}
        className={`h-8 w-8 p-0 ${className}`}
        title="Enhance with AI"
      >
        <Sparkles className="h-4 w-4" />
      </Button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              AI Statement Enhancer
            </DialogTitle>
          </DialogHeader>
          <AIStatementEnhancer
            initialText={text}
            fieldType={fieldType}
            context={context}
            onEnhance={handleEnhance}
            onClose={handleClose}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
