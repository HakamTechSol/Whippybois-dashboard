import {
  confirmPasswordReset,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  verifyPasswordResetCode,
} from 'firebase/auth'
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'

export const ADMIN_EMAIL_ALLOWLIST = [
  'admin@whippybois.com',
  'superadmin@whippybois.com',
  'owner@whippybois.com',
  'whippy@gmail.com',
  'whippybois@gmail.com',
  'hunainhalder5555@gmail.com',
  'fahadsiddiqui590@gmail.com',
]

const ADMIN_ROLES = ['admin', 'administrator', 'superadmin']

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

export function isAllowlistedAdminEmail(email) {
  return ADMIN_EMAIL_ALLOWLIST.includes(normalizeEmail(email))
}

export function mapFirebaseUser(user) {
  if (!user) return null
  return {
    id: user.uid,
    uid: user.uid,
    email: normalizeEmail(user.email),
    name: user.displayName || user.email,
    role: 'authenticated',
  }
}

export async function signIn({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, normalizeEmail(email), password)
  return {
    token: await credential.user.getIdToken(),
    user: mapFirebaseUser(credential.user),
  }
}

export async function signOutUser() {
  await signOut(auth)
}

export function getSessionUser() {
  return mapFirebaseUser(auth?.currentUser)
}

export async function checkIsAdmin(user = auth?.currentUser) {
  if (!user) return false
  const email = normalizeEmail(user.email)
  if (isAllowlistedAdminEmail(email)) return true

  try {
    const adminDoc = await getDoc(doc(db, 'admins', user.uid))
    if (adminDoc.exists()) return true
  } catch {
    // fall through to the other checks
  }

  if (email) {
    try {
      const byEmail = await getDocs(
        query(collection(db, 'admins'), where('email', '==', email), limit(1)),
      )
      if (!byEmail.empty) return true
    } catch {
      // fall through
    }
  }

  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid))
    if (userDoc.exists()) {
      const role = String(userDoc.data()?.role || '').toLowerCase()
      if (ADMIN_ROLES.includes(role)) return true
    }
  } catch {
    // fall through
  }

  return false
}

export async function requestPasswordReset(email) {
  const normalized = normalizeEmail(email)
  const continueUrl = `${window.location.origin}${import.meta.env.BASE_URL}reset-password`
  try {
    await sendPasswordResetEmail(auth, normalized, {
      url: continueUrl,
      handleCodeInApp: true,
    })
  } catch (error) {
    if (error?.code !== 'auth/unauthorized-continue-uri') throw error
    await sendPasswordResetEmail(auth, normalized)
  }
}

export async function verifyResetCode(oobCode) {
  return verifyPasswordResetCode(auth, oobCode)
}

export async function completePasswordReset(oobCode, newPassword) {
  await confirmPasswordReset(auth, oobCode, newPassword)
  if (auth.currentUser) {
    try {
      await signOut(auth)
    } catch {
      // ignore
    }
  }
}
