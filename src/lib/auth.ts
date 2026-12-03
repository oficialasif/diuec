import { auth, db } from './firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendEmailVerification,
  type User,
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { validatePasswordStrength } from './security/validation'

export type AuthUser = User

export async function signUp(email: string, password: string) {
  try {
    const passwordCheck = validatePasswordStrength(password)
    if (!passwordCheck.valid) {
      return { user: null, error: passwordCheck.errors[0] }
    }

    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Send email verification
    await sendEmailVerification(user).catch(() => {
      // Non-fatal if verification email fails to send immediately
    })

    // Create user profile in Firestore (strictly 'user' role)
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      displayName: user.email?.split('@')[0] || 'Player',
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

    return { user, error: null }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Registration failed'
    return { user: null, error: message }
  }
}

export async function signIn(email: string, password: string) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    // Establish HttpOnly server session cookie
    const idToken = await user.getIdToken()
    await fetch('/api/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({}),
    }).catch(() => {})

    return { user, error: null }
  } catch {
    return { user: null, error: 'Invalid email or password' }
  }
}

export async function signOut() {
  try {
    await fetch('/api/auth', { method: 'DELETE' }).catch(() => {})
    await firebaseSignOut(auth)
    return { error: null }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Sign out failed'
    return { error: message }
  }
}

export function onAuthStateChange(callback: (user: AuthUser | null) => void) {
  return onAuthStateChanged(auth, callback)
}
