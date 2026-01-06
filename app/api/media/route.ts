/**
 * Media API Routes
 * GET /api/media - Get all media files
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getAllMedia, getMediaCount, deleteMedia } from "@/lib/db/queries"

export async function GET(request: NextRequest) {
  try {
    await requireAuth()

    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get("type") as "image" | "video" | null
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined
    const offset = searchParams.get("offset") ? parseInt(searchParams.get("offset")!) : undefined

    const media = getAllMedia({
      type: type || undefined,
      limit,
      offset,
    })

    const total = getMediaCount()

    return NextResponse.json({ media, total })
  } catch (error: any) {
    console.error("Get media error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "获取媒体失败" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: "缺少媒体 ID" }, { status: 400 })
    }

    const success = deleteMedia(id)

    if (success) {
      return NextResponse.json({ success: true, message: "删除成功" })
    } else {
      return NextResponse.json({ error: "删除失败" }, { status: 500 })
    }
  } catch (error: any) {
    console.error("Delete media error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "删除媒体失败" }, { status: 500 })
  }
}
