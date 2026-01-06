/**
 * Logout API Route
 * POST /api/auth/logout
 */

import { NextResponse } from "next/server"
import { logoutUser } from "@/lib/auth"

export async function POST() {
  try {
    await logoutUser()
    return NextResponse.json({ success: true, message: "退出成功" })
  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json({ error: "退出失败" }, { status: 500 })
  }
}
