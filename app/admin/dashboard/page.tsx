"use client"

/**
 * Admin Dashboard Page
 * Shows statistics and recent articles
 */

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, FolderTree, Image as ImageIcon, FileQuestion } from "lucide-react"
import Link from "next/link"
import { formatDate } from "@/lib/utils"
import type { DashboardStats } from "@/lib/db/types"

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data.stats)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-destructive">加载统计数据失败</div>
      </div>
    )
  }

  const statCards = [
    {
      title: "总文章数",
      value: stats.totalArticles,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "已发布",
      value: stats.publishedArticles,
      icon: FileText,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "草稿",
      value: stats.draftArticles,
      icon: FileQuestion,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "分类数",
      value: stats.totalCategories,
      icon: FolderTree,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "媒体文件",
      value: stats.totalMedia,
      icon: ImageIcon,
      color: "text-pink-600",
      bgColor: "bg-pink-100",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">仪表板</h1>
        <p className="text-muted-foreground">欢迎回来！这是您的网站概览。</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Articles */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>最近文章</CardTitle>
            <Link href="/admin/articles">
              <span className="text-sm text-primary hover:underline">查看全部</span>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {stats.recentArticles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              还没有文章，去创建第一篇吧！
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentArticles.map((article) => (
                <div
                  key={article.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <Link href={`/admin/articles/${article.id}`} className="hover:underline">
                      <h3 className="font-medium truncate">{article.title}</h3>
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {article.category?.name || "未分类"} • {formatDate(article.created_at)}
                    </p>
                  </div>
                  <div className="ml-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        article.status === "published"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {article.status === "published" ? "已发布" : "草稿"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>快速操作</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/admin/articles/new">
              <div className="p-4 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer">
                <h3 className="font-medium">新建文章</h3>
                <p className="text-sm text-muted-foreground">创建并发布新文章</p>
              </div>
            </Link>
            <Link href="/admin/categories">
              <div className="p-4 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer">
                <h3 className="font-medium">管理分类</h3>
                <p className="text-sm text-muted-foreground">添加或编辑文章分类</p>
              </div>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>系统信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">版本</span>
              <span className="font-medium">RidgeView CMS v1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">数据库</span>
              <span className="font-medium">SQLite</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">框架</span>
              <span className="font-medium">Next.js 14</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
