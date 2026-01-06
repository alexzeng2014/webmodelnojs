/**
 * Articles List Page
 * Displays all published articles with filtering
 */

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { SiteHeader } from "@/components/frontend/site-header"
import { SiteFooter } from "@/components/frontend/site-footer"
import { formatDate } from "@/lib/utils"
import { Search } from "lucide-react"

async function getArticles() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/articles?status=published`, {
    cache: "no-store",
  })

  if (!res.ok) {
    return []
  }

  const data = await res.json()
  return data.articles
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

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: { category?: string; search?: string }
}) {
  const [articles, categories] = await Promise.all([getArticles(), getCategories()])

  // Filter articles based on search params
  const filteredArticles = articles.filter((article: any) => {
    const matchesCategory =
      !searchParams.category ||
      article.category?.slug === searchParams.category

    const matchesSearch =
      !searchParams.search ||
      article.title.toLowerCase().includes(searchParams.search.toLowerCase()) ||
      article.content?.toLowerCase().includes(searchParams.search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  const currentCategory = categories.find((c: any) => c.slug === searchParams.category)

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader categories={categories} />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              {currentCategory ? currentCategory.name : "全部文章"}
            </h1>
            {currentCategory?.description && (
              <p className="text-muted-foreground">{currentCategory.description}</p>
            )}
          </div>

          {/* Search */}
          <div className="mb-8 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索文章..."
                defaultValue={searchParams.search}
                className="pl-10"
              />
            </div>
          </div>

          {/* Articles */}
          {filteredArticles.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                没有找到文章
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {filteredArticles.map((article: any) => (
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
                            {article.category && (
                              <Badge variant="secondary">{article.category.name}</Badge>
                            )}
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
