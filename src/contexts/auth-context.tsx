'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, setPersistence, browserLocalPersistence, signOut as firebaseSignOut } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import type { User } from 'firebase/auth'
import { useRouter, usePathname } from 'next/navigation'
import { toast } from 'react-hot-toast'

const DEFAULT_AVATAR = 'https://api.dicebear.com/7.x/avataaars/svg'

interface AuthUser extends User {
  role?: 'user' | 'admin'
}

interface UserProfile {
  uid: string
  displayName: string | null
  email: string | null
  photoURL: string | null
  bio: string
  role: 'user' | 'admin'
  level: number
  followers: string[]
  following: string[]
  achievements: string[]
  createdAt: Date
  updatedAt: Date
}

interface AuthContextType {
  user: AuthUser | null
  userProfile: UserProfile | null
  loading: boolean
  signOut: () => Promise<void>
  isAdmin: boolean
  refreshUserProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  signOut: async () => { },
  isAdmin: false,
  refreshUserProfile: async () => { },
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [hasAdminClaim, setHasAdminClaim] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  // Set persistence to LOCAL at initialization
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence)
      .catch((error) => {
        console.error('Error setting persistence:', error)
      })
  }, [])

  const signOut = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' }).catch(() => {})
      await firebaseSignOut(auth)
      setUser(null)
      setUserProfile(null)
      setHasAdminClaim(false)
      router.push('/')
      toast.success('Signed out successfully')
    } catch (error) {
      console.error('Error signing out:', error)
      toast.error('Failed to sign out')
    }
  }

  const refreshUserProfile = async () => {
    if (!user) return

    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      if (userDoc.exists()) {
        setUserProfile(userDoc.data() as UserProfile)
      }
    } catch (error) {
      console.error('Error refreshing user profile:', error)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Check custom claims or verified primary admin email
        const tokenResult = await firebaseUser.getIdTokenResult().catch(() => null)
        const isPrimaryAdmin =
          firebaseUser.email === 'asifmahmud053@gmail.com' && firebaseUser.emailVerified
        setHasAdminClaim(
          isPrimaryAdmin ||
          tokenResult?.claims?.admin === true ||
          tokenResult?.claims?.role === 'admin'
        )

        // Get user profile from Firestore
        const userRef = doc(db, 'users', firebaseUser.uid)
        const userSnap = await getDoc(userRef)

        if (userSnap.exists()) {
          const profile = userSnap.data() as UserProfile
          setUserProfile(profile)
        }

        // Sync HttpOnly session cookie with server
        if (tokenResult?.token) {
          fetch('/api/auth', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${tokenResult.token}`,
            },
            body: JSON.stringify({}),
          }).catch(() => {})
        }

        setUser(firebaseUser as AuthUser)

        // Handle login page redirect
        if (pathname === '/auth/login') {
          router.push('/dashboard')
        }
      } else {
        setUser(null)
        setUserProfile(null)
        setHasAdminClaim(false)

        // Redirect to login if trying to access protected routes
        if (pathname.startsWith('/dashboard')) {
          router.push('/auth/login')
        }
      }
      setLoading(false)
    })

    return () => {
      unsubscribe()
    }
  }, [router, pathname])

  const isAdmin = hasAdminClaim || userProfile?.role === 'admin'

  const value = {
    user,
    userProfile,
    loading,
    signOut,
    isAdmin,
    refreshUserProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 