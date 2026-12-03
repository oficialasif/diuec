'use client'

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { X, Eye, EyeOff, Mail, Lock, User, ArrowRight, Facebook } from "lucide-react"
import { auth, db } from '@/lib/firebase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  updateProfile
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { toast } from 'react-hot-toast'
import { FirebaseError } from 'firebase/app'
import { validatePasswordStrength } from '@/lib/security/validation'

export function AuthModal({
  isOpen,
  onClose,
  onLogin,
}: {
  isOpen: boolean
  onClose: () => void
  onLogin: () => void
}) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [username, setUsername] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState("")
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleEsc)
    return () => window.removeEventListener("keydown", handleEsc)
  }, [onClose])

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = originalStyle
    }
    return () => {
      document.body.style.overflow = originalStyle
    }
  }, [isOpen])

  useEffect(() => {
    setEmail("")
    setPassword("")
    setUsername("")
    setConfirmPassword("")
    setFormError("")
  }, [isSignUp])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError("")

    if (isSignUp) {
      if (password !== confirmPassword) {
        setFormError("Passwords do not match")
        return
      }

      const passwordCheck = validatePasswordStrength(password)
      if (!passwordCheck.valid) {
        setFormError(passwordCheck.errors[0])
        return
      }
    }

    setIsLoading(true)

    try {
      if (isSignUp) {
        const { user } = await createUserWithEmailAndPassword(auth, email, password)

        await updateProfile(user, {
          displayName: username || email.split('@')[0],
        })

        await sendEmailVerification(user).catch(() => {})

        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: username || email.split('@')[0],
          photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
          bio: '',
          role: 'user',
          level: 1,
          followers: [],
          following: [],
          achievements: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })

        const idToken = await user.getIdToken()
        await fetch('/api/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({}),
        }).catch(() => {})

        toast.success('Account created. Verification email sent.')
      } else {
        const { user } = await signInWithEmailAndPassword(auth, email, password)
        const idToken = await user.getIdToken()
        await fetch('/api/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({}),
        }).catch(() => {})
        toast.success('Signed in successfully')
      }
      onLogin()
      onClose()
    } catch (error) {
      const errorMessage = error instanceof FirebaseError ? error.message : 'Authentication failed'
      setFormError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    setIsLoading(true)
    try {
      const authProvider = provider === 'google'
        ? new GoogleAuthProvider()
        : new FacebookAuthProvider()

      const result = await signInWithPopup(auth, authProvider)
      const user = result.user

      const userDocRef = doc(db, 'users', user.uid)
      await setDoc(userDocRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0],
        photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
        bio: '',
        role: 'user',
        level: 1,
        followers: [],
        following: [],
        achievements: [],
        lastLogin: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, {
        merge: true
      })

      const idToken = await user.getIdToken()
      await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({}),
      }).catch(() => {})

      toast.success('Signed in successfully')
      onLogin()
      onClose()
    } catch (error) {
      const errorMessage = error instanceof FirebaseError ? error.message : 'Social authentication failed'
      setFormError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181826]/30 backdrop-blur-sm p-4">
      <div
        ref={modalRef}
        className="relative w-full max-w-md overflow-hidden clay-card"
        style={{ maxHeight: "95vh" }}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-[#ECEAF4] p-2 text-[#5E5E76] hover:bg-[#E4E1F0] hover:text-[#181826] transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className="flex w-[200%] transition-transform duration-300 ease-out"
          style={{ transform: isSignUp ? "translateX(-50%)" : "translateX(0)" }}
        >
          {/* Login Form */}
          <div className="w-1/2 p-6 sm:p-8 overflow-y-auto max-h-[82vh]">
            <div className="mb-6 text-center mt-4">
              <h2 className="text-2xl font-semibold text-[#181826]">Sign in</h2>
              <p className="text-sm text-[#5E5E76] mt-1">Continue to DIU Esports Community</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8C8CA1]" />
                <input
                  type="email"
                  placeholder="Email address"
                  className="clay-input h-11 w-full pl-10 pr-4 text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8C8CA1]" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="clay-input h-11 w-full pl-10 pr-11 text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3.5 top-3 text-[#8C8CA1] hover:text-[#181826] transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label htmlFor="remember-me" className="flex items-center gap-2 text-[#5E5E76] cursor-pointer">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-[#181826]/10 text-[#6D4AFF] focus:ring-[#6D4AFF]"
                  />
                  Remember me
                </label>
              </div>

              {formError && (
                <div className="rounded-[12px] bg-[#FEE2E2] px-3.5 py-2.5 text-xs text-[#DC2626]">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="clay-btn-primary flex h-11 w-full items-center justify-center px-4 text-sm font-medium disabled:opacity-50"
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#181826]/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-2.5 text-[#8C8CA1]">Or continue with</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  disabled={isLoading}
                  className="clay-btn-secondary flex h-10 w-full items-center justify-center px-3 text-sm font-medium disabled:opacity-50"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('facebook')}
                  disabled={isLoading}
                  className="clay-btn-secondary flex h-10 w-full items-center justify-center px-3 text-sm font-medium disabled:opacity-50"
                >
                  <Facebook className="mr-2 h-4 w-4 text-[#1877F2]" />
                  Facebook
                </button>
              </div>
            </div>

            <div className="mt-6 text-center pb-4">
              <p className="text-sm text-[#5E5E76]">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  className="font-medium text-[#6D4AFF] hover:text-[#6D4AFF] transition-colors"
                  onClick={() => setIsSignUp(true)}
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>

          {/* Sign Up Form */}
          <div className="w-1/2 p-6 sm:p-8 overflow-y-auto max-h-[82vh]">
            <div className="mb-6 text-center mt-4">
              <h2 className="text-2xl font-semibold text-[#181826]">Create account</h2>
              <p className="text-sm text-[#5E5E76] mt-1">Join the DIU Esports community</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8C8CA1]" />
                <input
                  type="text"
                  placeholder="Username"
                  className="clay-input h-11 w-full pl-10 pr-4 text-sm"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8C8CA1]" />
                <input
                  type="email"
                  placeholder="Email address"
                  className="clay-input h-11 w-full pl-10 pr-4 text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8C8CA1]" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (8+ chars, upper, lower, number, symbol)"
                  className="clay-input h-11 w-full pl-10 pr-11 text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3.5 top-3 text-[#8C8CA1] hover:text-[#181826] transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8C8CA1]" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  className="clay-input h-11 w-full pl-10 pr-11 text-sm"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3.5 top-3 text-[#8C8CA1] hover:text-[#181826] transition-colors"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <label htmlFor="terms" className="flex items-center gap-2 text-xs text-[#5E5E76] cursor-pointer">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  className="h-4 w-4 rounded border-[#181826]/10 text-[#6D4AFF] focus:ring-[#6D4AFF]"
                  required
                />
                <span>
                  I agree to the{" "}
                  <a href="#" className="font-medium text-[#6D4AFF] hover:underline">Terms</a>{" "}
                  and{" "}
                  <a href="#" className="font-medium text-[#6D4AFF] hover:underline">Privacy Policy</a>
                </span>
              </label>

              {formError && (
                <div className="rounded-[12px] bg-[#FEE2E2] px-3.5 py-2.5 text-xs text-[#DC2626]">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="clay-btn-primary flex h-11 w-full items-center justify-center text-sm font-medium disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? "Creating account..." : (
                  <>
                    <span>Sign up</span>
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#181826]/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-2.5 text-[#8C8CA1]">Or sign up with</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  disabled={isLoading}
                  className="clay-btn-secondary flex h-10 w-full items-center justify-center px-3 text-sm font-medium disabled:opacity-50"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('facebook')}
                  disabled={isLoading}
                  className="clay-btn-secondary flex h-10 w-full items-center justify-center px-3 text-sm font-medium disabled:opacity-50"
                >
                  <Facebook className="mr-2 h-4 w-4 text-[#1877F2]" />
                  Facebook
                </button>
              </div>
            </div>

            <div className="mt-6 text-center pb-4">
              <p className="text-sm text-[#5E5E76]">
                Already have an account?{" "}
                <button
                  type="button"
                  className="font-medium text-[#6D4AFF] hover:text-[#6D4AFF] transition-colors"
                  onClick={() => setIsSignUp(false)}
                >
                  Sign in
                </button>
              </p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 space-x-2 z-10">
          <button
            onClick={() => setIsSignUp(false)}
            className={`h-1.5 rounded-full transition-all duration-200 ${
              !isSignUp ? "bg-[#6D4AFF] w-8" : "bg-[#ECEAF4] w-5"
            }`}
            aria-label="Go to sign in"
          />
          <button
            onClick={() => setIsSignUp(true)}
            className={`h-1.5 rounded-full transition-all duration-200 ${
              isSignUp ? "bg-[#6D4AFF] w-8" : "bg-[#ECEAF4] w-5"
            }`}
            aria-label="Go to sign up"
          />
        </div>
      </div>
    </div>
  )
}
