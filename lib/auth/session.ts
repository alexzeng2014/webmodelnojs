/**
 * Session Configuration
 * Using iron-session for session management
 */

import { IronSessionOptions } from "iron-session"

export interface SessionData {
  userId?: number
  username?: string
  isLoggedIn?: boolean
}

export const sessionOptions: IronSessionOptions = {
  password: process.env.SESSION_PASSWORD || "change-this-password-in-production-use-32-chars",
  cookieName: "ridgeview-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  },
}
