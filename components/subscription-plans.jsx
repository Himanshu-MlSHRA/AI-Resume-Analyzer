"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Crown, Star, Zap } from "lucide-react"
import { SUBSCRIPTION_PLANS, formatPrice, calculateSavings } from "@/lib/subscription-plans"

export function SubscriptionPlans({ onPlanSelect, isLoading = false }) {
  const [selectedPlan, setSelectedPlan] = useState('monthly')

  const handlePlanSelect = (planId) => {
    setSelectedPlan(planId)
    onPlanSelect(planId)
  }

  const getPlanIcon = (planId) => {
    switch (planId) {
      case 'weekly':
        return <Zap className="h-6 w-6" />
      case 'monthly':
        return <Crown className="h-6 w-6" />
      case 'yearly':
        return <Star className="h-6 w-6" />
      default:
        return <Crown className="h-6 w-6" />
    }
  }

  const getPlanColor = (planId) => {
    switch (planId) {
      case 'weekly':
        return 'text-blue-600'
      case 'monthly':
        return 'text-purple-600'
      case 'yearly':
        return 'text-green-600'
      default:
        return 'text-purple-600'
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-2">Choose Your Plan</h2>
        <p className="text-muted-foreground">
          Unlock the full potential of your resume with our AI-powered features
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {Object.values(SUBSCRIPTION_PLANS).map((plan) => {
          const savings = calculateSavings(plan.id)
          const isSelected = selectedPlan === plan.id
          
          return (
            <Card 
              key={plan.id}
              className={`relative cursor-pointer transition-all duration-300 hover:scale-105 ${
                isSelected 
                  ? 'ring-2 ring-primary border-primary shadow-lg' 
                  : 'border-border hover:border-primary/50'
              } ${plan.popular ? 'border-primary/50' : ''}`}
              onClick={() => handlePlanSelect(plan.id)}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-3 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}
              
              {savings && (
                <div className="absolute -top-3 right-3">
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    Save {savings.percentage}%
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div className={`mx-auto mb-4 ${getPlanColor(plan.id)}`}>
                  {getPlanIcon(plan.id)}
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-sm">{plan.description}</CardDescription>
                
                <div className="mt-4">
                  <div className="text-3xl font-bold text-foreground">
                    {formatPrice(plan.price)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    per {plan.interval}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  className={`w-full ${
                    isSelected 
                      ? 'bg-primary hover:bg-primary/90' 
                      : 'bg-secondary hover:bg-secondary/90'
                  }`}
                  disabled={isLoading}
                >
                  {isSelected ? 'Selected' : 'Select Plan'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="text-center text-sm text-muted-foreground">
        <p>All plans include a 7-day money-back guarantee</p>
        <p>Cancel anytime • No hidden fees</p>
      </div>
    </div>
  )
}
