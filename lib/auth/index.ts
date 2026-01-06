/**
 * Authentication Helper Functions
 */

import { getIronSession } from "iron-session"
import { cookies } from "next/headers"
import bcrypt from "bcryptjs"
import type { SessionData, sessionOptions } from "./session"
import { findUserByUsername } from "../db/queries"

export type { SessionData } from "./session"
export { sessionOptions } from "./session"

/**
 * Get current session
 */
export async function getSession() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions)
  return session
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession()
  return session.isLoggedIn === true && session.userId !== undefined
}

/**
 * Get current user
 */
export async function getCurrentUser() {
  const session = await getSession()
  if (!session.isLoggedIn || !session.userId) {
    return null
  }

  const { findUserById } = await import("../db/queries")
  return findUserById(session.userId)
}

/**
 * Verify user credentials
 */
export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  const user = findUserByUsername(username)
  if (!user) {
    return false
  }

  return bcrypt.compare(password, user.password_hash)
}

/**
 * Login user
 */
export async function loginUser(username: string, password: string): Promise<boolean> {
  const isValid = await verifyCredentials(username, password)
  if (!isValid) {
    return false
  }

  const user = findUserByUsername(username)!
  const session = await getSession()
  session.userId = user.id
  session.username = user.username
  session.isLoggedIn = true
  await session.save()

  return true
}

/**
 * Logout user
 */
export async function logoutUser(): Promise<void> {
  const session = await getSession()
  session.destroy()
}

/**
 * Require authentication - use in server components/actions
 */
export async function requireAuth(): Promise<{ userId: number; username: string }> {
  const session = await getSession()
  if (!session.isLoggedIn || !session.userId) {
    throw new Error("Unauthorized")
  }
  return {
    userId: session.userId,
    username: session.username!,
  }
}
