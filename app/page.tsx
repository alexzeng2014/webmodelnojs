/**
 * Home Page
 * Displays latest published articles
 */

import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/frontend/site-header"
import { SiteFooter } from "@/components/frontend/site-footer"
import { formatDate } from "@/lib/utils"

async function getRecentArticles() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/articles?status=published&limit=6`, {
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

export default async function HomePage() {
  const [articles, categories] = await Promise.all([getRecentArticles(), getCategories()])

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader categories={categories} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-muted/50 to-background py-16 md:py-24">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              欢迎来到 RidgeView
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              探索精彩内容，发现新观点
            </p>
            <Link href="/articles">
              <Button size="lg">浏览文章</Button>
            </Link>
          </div>
        </section>

        {/* Recent Articles */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">最新文章</h2>
              <Link href="/articles">
                <Button variant="outline">查看全部</Button>
              </Link>
            </div>

            {articles.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">还没有发布的文章</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {articles.map((article: any) => (
                  <Link key={article.id} href={`/articles/${article.slug}`}>
                    <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                      {article.featured_image && (
                        <div className="aspect-video overflow-hidden rounded-t-lg">
                          <img
                            src={article.featured_image}
                            alt={article.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                          {article.category && (
                            <Badge variant="secondary">{article.category.name}</Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {formatDate(article.created_at)}
                          </span>
                        </div>
                        <h3 className="font-bold text-lg line-clamp-2">{article.title}</h3>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground line-clamp-3">
                          {article.excerpt || "暂无摘要"}
                        </p>
                      </CardContent>
                      <CardFooter>
                        <span className="text-sm text-primary">阅读更多 →</span>
                      </CardFooter>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Categories Section */}
        {categories.length > 0 && (
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-center mb-8">浏览分类</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
                {categories.map((category: any) => (
                  <Link key={category.id} href={`/categories/${category.slug}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardHeader>
                        <h3 className="font-semibold text-lg">{category.name}</h3>
                        {category.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
