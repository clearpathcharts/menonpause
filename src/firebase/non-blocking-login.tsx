'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  UserCredential,
} from 'firebase/auth';

/** 
 * Initiates anonymous sign-in.
 * This is an async operation. The auth state is handled by the global onAuthStateChanged listener.
 * Returns the promise from signInAnonymously.
 */
export function initiateAnonymousSignIn(authInstance: Auth): Promise<UserCredential> {
  return signInAnonymously(authInstance);
}

/** 
 * Initiates email/password sign-up.
 * This is an async operation. The auth state is handled by the global onAuthStateChanged listener.
 * Returns the promise from createUserWithEmailAndPassword to allow for error handling.
 */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  return createUserWithEmailAndPassword(authInstance, email, password);
}

/** 
 * Initiates email/password sign-in.
 * This is an async operation. The auth state is handled by the global onAuthStateChanged listener.
 * Returns the promise from signInWithEmailAndPassword to allow for error handling.
 */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(authInstance, email, password);
}
