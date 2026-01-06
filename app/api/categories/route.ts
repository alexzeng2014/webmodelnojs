/**
 * Categories API Routes
 * GET /api/categories - Get all categories
 * POST /api/categories - Create new category (admin only)
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getAllCategories, createCategory } from "@/lib/db/queries"

export async function GET() {
  try {
    const categories = getAllCategories()
    return NextResponse.json({ categories })
  } catch (error) {
    console.error("Get categories error:", error)
    return NextResponse.json({ error: "获取分类失败" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const { name, description } = body

    if (!name) {
      return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 })
    }

    const category = createCategory(name, description)
    return NextResponse.json({ category }, { status: 201 })
  } catch (error: any) {
    console.error("Create category error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "创建分类失败" }, { status: 500 })
  }
}
