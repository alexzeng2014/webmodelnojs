/**
 * Article Detail Page
 * Displays single article with full content
 */

import Link from "next/link"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/frontend/site-header"
import { SiteFooter } from "@/components/frontend/site-footer"
import { formatDate } from "@/lib/utils"
import { ArrowLeft, Calendar } from "lucide-react"

async function getArticle(slug: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  const res = await fetch(`${baseUrl}/api/articles/slug/${slug}`, {
    cache: "no-store",
  })

  if (!res.ok) {
    return null
  }

  const data = await res.json()
  return data.article
}

async function getCategories() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/categories`, {
    cache: "no-store",
  })

  if (!res.ok) {
    return []
  }

  const data = await res.json()
  return data.categories
}

export default async function ArticlePage({
  params,
}: {
  params: { slug: string }
}) {
  const article = await getArticle(params.slug)
  const categories = await getCategories()

  if (!article) {
    notFound()
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader categories={categories} />

      <main className="flex-1 py-12">
        <article className="container mx-auto px-4 max-w-4xl">
          {/* Back Button */}
          <Link href="/articles">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回文章列表
            </Button>
          </Link>

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              {article.category && (
                <Link href={`/categories/${article.category.slug}`}>
                  <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                    {article.category.name}
                  </Badge>
                </Link>
              )}
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatDate(article.created_at)}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-4">{article.title}</h1>

            {article.excerpt && (
              <p className="text-xl text-muted-foreground">{article.excerpt}</p>
            )}
          </header>

          {/* Featured Image */}
          {article.featured_image && (
            <div className="mb-8 aspect-video overflow-hidden rounded-xl">
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Article Content */}
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Article Footer */}
          <footer className="mt-12 pt-8 border-t">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                发布于 {formatDate(article.created_at)}
              </p>
              <Link href="/articles">
                <Button variant="outline">浏览更多文章</Button>
              </Link>
            </div>
          </footer>
        </article>
      </main>

      <SiteFooter />
    </div>
  )
}
