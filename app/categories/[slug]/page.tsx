/**
 * Category Page
 * Displays all articles in a specific category
 */

import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SiteHeader } from "@/components/frontend/site-header"
import { SiteFooter } from "@/components/frontend/site-footer"
import { formatDate } from "@/lib/utils"

async function getCategory(slug: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/categories`, {
    cache: "no-store",
  })

  if (!res.ok) {
    return null
  }

  const data = await res.json()
  return data.categories.find((c: any) => c.slug === slug)
}

async function getArticles(categorySlug: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/articles?status=published`, {
    cache: "no-store",
  })

  if (!res.ok) {
    return []
  }

  const data = await res.json()
  return data.articles.filter((a: any) => a.category?.slug === categorySlug)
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

export default async function CategoryPage({
  params,
}: {
  params: { slug: string }
}) {
  const category = await getCategory(params.slug)
  const articles = await getArticles(params.slug)
  const categories = await getCategories()

  if (!category) {
    notFound()
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader categories={categories} />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Link href="/articles">
                <span className="text-sm text-muted-foreground hover:text-foreground">文章</span>
              </Link>
              <span className="text-sm text-muted-foreground">/</span>
              <span className="text-sm text-muted-foreground">{category.name}</span>
            </div>
            <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
            {category.description && (
              <p className="text-muted-foreground">{category.description}</p>
            )}
            <p className="text-sm text-muted-foreground mt-2">
              {articles.length} 篇文章
            </p>
          </div>

          {/* Articles */}
          {articles.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                该分类下还没有文章
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {articles.map((article: any) => (
                <Link key={article.id} href={`/articles/${article.slug}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row gap-6">
                        {/* Featured Image */}
                        {article.featured_image && (
                          <div className="md:w-64 aspect-video md:aspect-[4/3] overflow-hidden rounded-lg shrink-0">
                            <img
                              src={article.featured_image}
                              alt={article.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs text-muted-foreground">
                              {formatDate(article.created_at)}
                            </span>
                          </div>
                          <h2 className="text-xl font-bold mb-2 line-clamp-2">{article.title}</h2>
                          <p className="text-muted-foreground line-clamp-2 mb-4">
                            {article.excerpt || "暂无摘要"}
                          </p>
                          <span className="text-sm text-primary">阅读全文 →</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
