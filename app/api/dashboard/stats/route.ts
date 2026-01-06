/**
 * Dashboard Stats API Route
 * GET /api/dashboard/stats - Get dashboard statistics
 */

import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getDashboardStats } from "@/lib/db/queries"

export async function GET() {
  try {
    await requireAuth()

    const stats = getDashboardStats()

    return NextResponse.json({ stats })
  } catch (error: any) {
    console.error("Get dashboard stats error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "获取统计数据失败" }, { status: 500 })
  }
}
