"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { XCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Navigation } from "@/components/navigation"

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation showBackButton={false} title="Payment Cancelled" />
      <div className="flex items-center justify-center p-4 pt-20">
        <Card className="border-border max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <XCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Payment Cancelled</h2>
            <p className="text-muted-foreground mb-4">
              Your payment was cancelled. No charges have been made to your account.
            </p>
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/auth/signup">Try Again</Link>
              </Button>
              <Button variant="outline" asChild className="w-full">
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">
              <p>Need help? <Link href="/support" className="text-accent hover:underline">Contact Support</Link></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
