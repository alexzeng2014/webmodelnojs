/**
 * Category API Routes
 * PUT /api/categories/[id] - Update category (admin only)
 * DELETE /api/categories/[id] - Delete category (admin only)
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getCategoryById, updateCategory, deleteCategory } from "@/lib/db/queries"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth()

    const id = parseInt(params.id)
    const body = await request.json()
    const { name, description } = body

    if (!name) {
      return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 })
    }

    const category = updateCategory(id, name, description)

    if (!category) {
      return NextResponse.json({ error: "分类不存在" }, { status: 404 })
    }

    return NextResponse.json({ category })
  } catch (error: any) {
    console.error("Update category error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "更新分类失败" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth()

    const id = parseInt(params.id)

    // Check if category exists
    const category = getCategoryById(id)
    if (!category) {
      return NextResponse.json({ error: "分类不存在" }, { status: 404 })
    }

    const success = deleteCategory(id)

    if (success) {
      return NextResponse.json({ success: true, message: "删除成功" })
    } else {
      return NextResponse.json({ error: "删除失败" }, { status: 500 })
    }
  } catch (error: any) {
    console.error("Delete category error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "删除分类失败" }, { status: 500 })
  }
}
