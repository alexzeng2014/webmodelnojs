/**
 * Article API Routes
 * GET /api/articles/[id] - Get single article
 * PUT /api/articles/[id] - Update article (admin only)
 * DELETE /api/articles/[id] - Delete article (admin only)
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getArticleById, updateArticle, deleteArticle } from "@/lib/db/queries"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id)
    const article = getArticleById(id)

    if (!article) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 })
    }

    return NextResponse.json({ article })
  } catch (error) {
    console.error("Get article error:", error)
    return NextResponse.json({ error: "获取文章失败" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth()

    const id = parseInt(params.id)
    const body = await request.json()
    const { title, slug, content, excerpt, featured_image, category_id, status } = body

    const article = updateArticle(id, {
      title,
      slug,
      content,
      excerpt,
      featured_image,
      category_id,
      status,
    })

    if (!article) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 })
    }

    return NextResponse.json({ article })
  } catch (error: any) {
    console.error("Update article error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "更新文章失败" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth()

    const id = parseInt(params.id)

    // Check if article exists
    const article = getArticleById(id)
    if (!article) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 })
    }

    const success = deleteArticle(id)

    if (success) {
      return NextResponse.json({ success: true, message: "删除成功" })
    } else {
      return NextResponse.json({ error: "删除失败" }, { status: 500 })
    }
  } catch (error: any) {
    console.error("Delete article error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "删除文章失败" }, { status: 500 })
  }
}
