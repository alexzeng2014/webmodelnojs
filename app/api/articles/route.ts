/**
 * Articles API Routes
 * GET /api/articles - Get articles with optional filters
 * POST /api/articles - Create new article (admin only)
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { getArticles, createArticle, getArticleCount } from "@/lib/db/queries"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    const status = searchParams.get("status") as "draft" | "published" | null
    const categoryId = searchParams.get("categoryId") ? parseInt(searchParams.get("categoryId")!) : null
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined
    const offset = searchParams.get("offset") ? parseInt(searchParams.get("offset")!) : undefined
    const search = searchParams.get("search") || undefined

    const articles = getArticles({
      status: status || undefined,
      categoryId: categoryId || undefined,
      limit,
      offset,
      search,
    })

    return NextResponse.json({ articles })
  } catch (error) {
    console.error("Get articles error:", error)
    return NextResponse.json({ error: "获取文章失败" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    const body = await request.json()
    const { title, slug, content, excerpt, featured_image, category_id, status } = body

    if (!title) {
      return NextResponse.json({ error: "标题不能为空" }, { status: 400 })
    }

    const article = createArticle({
      title,
      slug,
      content,
      excerpt,
      featured_image,
      category_id,
      status,
    })

    return NextResponse.json({ article }, { status: 201 })
  } catch (error: any) {
    console.error("Create article error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    // Check for unique constraint violation
    if (error.message && error.message.includes("UNIQUE")) {
      return NextResponse.json({ error: "文章链接已存在，请使用不同的标题或手动指定链接" }, { status: 400 })
    }

    return NextResponse.json({ error: "创建文章失败" }, { status: 500 })
  }
}
