'use client'

import { useState } from 'react'
import { signInWithEmailAndPassword, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { auth, db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import Link from 'next/link'
import { Shield, Lock, Mail, Loader2, KeyRound } from 'lucide-react'

export default function DiuecAdminPortal() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const router = useRouter()

  const PRIMARY_ADMIN_EMAIL = 'asifmahmud053@gmail.com'

  const checkAdminRole = async (userId: string) => {
    try {
      const currentUser = auth.currentUser
      if (currentUser && currentUser.uid === userId) {
        if (currentUser.email === PRIMARY_ADMIN_EMAIL && currentUser.emailVerified) {
          return true
        }
        const tokenResult = await currentUser.getIdTokenResult()
        if (tokenResult.claims?.admin === true || tokenResult.claims?.role === 'admin') {
          return true
        }
      }

      const userDoc = await getDoc(doc(db, 'users', userId))
      if (!userDoc.exists()) {
        toast.error('User profile not found. Please contact support.')
        return false
      }

      const userData = userDoc.data()
      const userRole = userData?.role?.toString().toLowerCase()
      return userRole === 'admin'
    } catch {
      toast.error('Error verifying admin privileges. Please try again.')
      return false
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      // Check if user is admin
      const isAdmin = await checkAdminRole(user.uid)
      if (!isAdmin) {
        await signOut(auth)
        toast.error('Access denied. Admin privileges required.')
        setLoading(false)
        return
      }

      const idToken = await user.getIdToken()
      await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({}),
      }).catch(() => {})

      toast.success('Welcome back, Admin')
      router.push('/diuec/dashboard')
    } catch {
      toast.error('Invalid email or password')
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)

    try {
      const provider = new GoogleAuthProvider()
      const userCredential = await signInWithPopup(auth, provider)
      const user = userCredential.user

      const isAdmin = await checkAdminRole(user.uid)

      if (!isAdmin) {
        await signOut(auth)
        toast.error('Access denied. Admin privileges required.')
        setGoogleLoading(false)
        return
      }

      // Ensure verified primary admin has a profile document in Firestore
      if (user.email === PRIMARY_ADMIN_EMAIL && user.emailVerified) {
        const { setDoc, serverTimestamp } = await import('firebase/firestore')
        await setDoc(
          doc(db, 'users', user.uid),
          {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || 'Admin',
            photoURL: user.photoURL || '',
            role: 'admin',
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {})
      }

      const idToken = await user.getIdToken()
      await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({}),
      }).catch(() => {})

      toast.success('Admin access granted via Google')
      router.push('/diuec/dashboard')
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast.error('Login cancelled')
      } else {
        toast.error('Failed to login with Google')
      }
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F3F8] text-[#181826] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 clay-card flex items-center justify-center mb-5">
            <KeyRound className="h-7 w-7 text-[#6D4AFF]" strokeWidth={1.75} />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#181826]">
            DIUEC Portal
          </h2>
          <p className="text-sm text-[#5E5E76] mt-1">
            Authorized administrators only
          </p>
        </div>

        <div className="clay-card p-7">
          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#2D2D42] mb-1.5">
                Admin email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Shield className="h-4 w-4 text-[#8C8CA1]" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="clay-input block w-full pl-10 pr-3.5 py-2.5 text-sm"
                  placeholder="admin@diuec.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#2D2D42] mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-[#8C8CA1]" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="clay-input block w-full pl-10 pr-3.5 py-2.5 text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="clay-btn-primary w-full flex justify-center items-center py-2.5 px-4 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Authenticating...
                </>
              ) : (
                'Access Dashboard'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#181826]/10"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2.5 bg-white text-[#8C8CA1]">Or continue with</span>
            </div>
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="clay-btn-secondary w-full flex items-center justify-center gap-3 py-2.5 px-4 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
