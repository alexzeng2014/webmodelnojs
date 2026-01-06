/**
 * Get Article Count for Category API Route
 */

import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getCategoryArticleCount } from "@/lib/db/queries"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    await requireAuth()

    const categoryId = parseInt(params.id)
    const count = getCategoryArticleCount(categoryId)

    return NextResponse.json({ count })
  } catch (error: any) {
    console.error("Get category article count error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "获取文章数量失败" }, { status: 500 })
  }
}
