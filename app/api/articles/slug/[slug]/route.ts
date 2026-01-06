/**
 * Article by Slug API Route
 * GET /api/articles/slug/[slug] - Get article by slug
 */

import { NextRequest, NextResponse } from "next/server"
import { getArticleBySlug } from "@/lib/db/queries"

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const article = getArticleBySlug(params.slug)

    if (!article) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 })
    }

    return NextResponse.json({ article })
  } catch (error) {
    console.error("Get article by slug error:", error)
    return NextResponse.json({ error: "获取文章失败" }, { status: 500 })
  }
}
