'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AuthModal } from '@/components/auth/auth'
import { Button } from '@/components/shared/ui/button'
import { ArrowLeft, Gamepad2 } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { sanitizeRedirectPath } from '@/lib/security/validation'

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()
  const nextPath = sanitizeRedirectPath(searchParams.get('next'), '/dashboard')
  const [isOpen, setIsOpen] = useState(true)

  useEffect(() => {
    if (!loading && user) {
      user.getIdToken().then((idToken) =>
        fetch('/api/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({}),
        })
      ).finally(() => {
        router.replace(nextPath)
      })
    }
  }, [user, loading, router, nextPath])

  const handleClose = () => {
    setIsOpen(false)
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-[#F4F3F8] flex items-center justify-center p-4">
      <div className="clay-card p-8 max-w-md w-full text-center space-y-6">
        <div className="w-12 h-12 rounded-[16px] clay-btn-primary flex items-center justify-center mx-auto">
          <Gamepad2 className="w-6 h-6 text-white" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold text-[#181826]">DIU Esports</h1>
          <p className="text-sm text-[#5E5E76]">Sign in to access your player dashboard and teams</p>
        </div>

        <div className="flex flex-col gap-3">
          <Button onClick={() => setIsOpen(true)} className="w-full">
            Open sign in
          </Button>
          <Button variant="outline" onClick={() => router.push('/')} className="w-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Button>
        </div>

        <AuthModal
          isOpen={isOpen}
          onClose={handleClose}
          onLogin={() => router.replace(nextPath)}
        />
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F3F8] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#ECEAF4] border-t-[#6D4AFF] rounded-full animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
