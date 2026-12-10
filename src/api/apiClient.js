import { isFirebaseConfigured } from '../lib/firebase'

export { isFirebaseConfigured }

const FIREBASE_ERROR_MESSAGES = {
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/invalid-login-credentials': 'Invalid email or password.',
  'auth/wrong-password': 'Invalid email or password.',
  'auth/user-not-found': 'Invalid email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/missing-password': 'Password is required.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/email-already-in-use': 'An account already exists for this email.',
  'auth/weak-password': 'Choose a stronger password (at least 8 characters).',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/unauthorized-domain': 'This domain is not authorised in Firebase Authentication.',
  'permission-denied': 'You do not have permission to perform this action.',
  'unauthenticated': 'Please sign in again to continue.',
  'failed-precondition': 'This action is not available yet. Please try again.',
  'unavailable': 'The service is temporarily unavailable. Please try again.',
  'not-found': 'The requested record was not found.',
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  if (typeof error === 'string' && error.trim()) return error
  const code = error.code || error?.customData?.code
  if (code && FIREBASE_ERROR_MESSAGES[code]) return FIREBASE_ERROR_MESSAGES[code]
  const message = error.message || error?.details
  if (typeof message === 'string' && message.trim()) return message
  return fallback
}
