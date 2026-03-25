'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'

export default function ChangePasswordPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />
      <main className="container mx-auto px-4 py-10">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Change password page is ready. I can add the full secure form and API integration in the next step.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}

