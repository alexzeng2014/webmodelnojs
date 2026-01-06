"use client"

/**
 * Admin Article Editor Page
 * Create or edit articles with rich text editor
 */

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RichTextEditor } from "@/components/admin/rich-text-editor"
import { MediaUpload } from "@/components/admin/media-upload"
import type { ArticleWithCategory, Category } from "@/lib/db/types"
import { generateSlug, generateExcerpt } from "@/lib/utils"

export default function ArticleEditorPage({
  params,
}: {
  params: { id: string }
}) {
  const router = useRouter()
  const articleId = params.id === "new" ? null : parseInt(params.id)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [article, setArticle] = useState<Partial<ArticleWithCategory>>({
    title: "",
    slug: "",
    content: "",
    excerpt: "",
    featured_image: "",
    category_id: null,
    status: "draft",
  })

  const [showMediaUpload, setShowMediaUpload] = useState(false)

  useEffect(() => {
    fetchData()
  }, [articleId])

  const fetchData = async () => {
    try {
      // Fetch categories
      const catRes = await fetch("/api/categories")
      const catData = await catRes.json()
      setCategories(catData.categories)

      // Fetch article if editing
      if (articleId) {
        const artRes = await fetch(`/api/articles/${articleId}`)
        if (artRes.ok) {
          const artData = await artRes.json()
          setArticle(artData.article)
        }
      }
    } catch (err) {
      console.error("Failed to fetch data:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (publish = false) => {
    setSaving(true)

    try {
      const payload = {
        ...article,
        status: publish ? "published" : "draft",
        // Auto-generate slug if not provided
        slug: article.slug || generateSlug(article.title || ""),
        // Auto-generate excerpt if not provided
        excerpt: article.excerpt || generateExcerpt(article.content || ""),
      }

      const url = articleId ? `/api/articles/${articleId}` : "/api/articles"
      const method = articleId ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.ok) {
        if (!articleId) {
          router.push(`/admin/articles/${data.article.id}`)
        } else {
          // Update local state
          setArticle(data.article)
        }
      } else {
        alert(data.error || "保存失败")
      }
    } catch (err) {
      alert("保存失败，请稍后重试")
    } finally {
      setSaving(false)
    }
  }

  const handleMediaSelect = (url: string) => {
    setArticle({ ...article, featured_image: url })
    setShowMediaUpload(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {articleId ? "编辑文章" : "新建文章"}
          </h1>
          <p className="text-muted-foreground">
            {articleId ? "修改文章内容" : "创建一篇新文章"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/admin/articles")}
          >
            取消
          </Button>
          <Button
            variant="outline"
            onClick={() => handleSave(false)}
            disabled={saving}
          >
            {saving ? "保存中..." : "保存草稿"}
          </Button>
          <Button onClick={() => handleSave(true)} disabled={saving}>
            {saving ? "发布中..." : article.status === "published" ? "更新发布" : "发布文章"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Main Content */}
        <div className="space-y-6">
          {/* Title */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">文章标题 *</Label>
                  <Input
                    id="title"
                    value={article.title}
                    onChange={(e) =>
                      setArticle({ ...article, title: e.target.value })
                    }
                    placeholder="输入文章标题..."
                    className="text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">URL 链接</Label>
                  <Input
                    id="slug"
                    value={article.slug}
                    onChange={(e) =>
                      setArticle({ ...article, slug: e.target.value })
                    }
                    placeholder="自动生成或手动输入"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rich Text Editor */}
          <Card>
            <CardHeader>
              <CardTitle>文章内容</CardTitle>
            </CardHeader>
            <CardContent>
              <RichTextEditor
                content={article.content}
                onChange={(content) => setArticle({ ...article, content })}
                placeholder="开始编写文章内容..."
              />
            </CardContent>
          </Card>

          {/* Excerpt */}
          <Card>
            <CardHeader>
              <CardTitle>摘要</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={article.excerpt}
                onChange={(e) =>
                  setArticle({ ...article, excerpt: e.target.value })
                }
                placeholder="文章摘要（可选，留空将自动生成）"
                rows={3}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Category */}
          <Card>
            <CardHeader>
              <CardTitle>发布设置</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>分类</Label>
                <Select
                  value={article.category_id?.toString() || ""}
                  onValueChange={(value) =>
                    setArticle({
                      ...article,
                      category_id: value ? parseInt(value) : null,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">无分类</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>状态</Label>
                <Select
                  value={article.status}
                  onValueChange={(value: "draft" | "published") =>
                    setArticle({ ...article, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="published">已发布</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Featured Image */}
          <Card>
            <CardHeader>
              <CardTitle>特色图片</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {article.featured_image && (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <img
                    src={article.featured_image}
                    alt="Featured"
                    className="object-cover w-full h-full"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() =>
                      setArticle({ ...article, featured_image: "" })
                    }
                  >
                    移除
                  </Button>
                </div>
              )}
              <Button
                variant={article.featured_image ? "outline" : "default"}
                className="w-full"
                onClick={() => setShowMediaUpload(true)}
              >
                {article.featured_image ? "更换图片" : "选择图片"}
              </Button>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="pt-6 space-y-2">
              <Button
                className="w-full"
                onClick={() => handleSave(true)}
                disabled={saving}
              >
                {saving ? "保存中..." : "保存并发布"}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleSave(false)}
                disabled={saving}
              >
                保存草稿
              </Button>
              {articleId && (
                <Button
                  variant="ghost"
                  className="w-full"
                  asChild
                >
                  <a
                    href={`/articles/${article.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    查看文章
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Media Upload Dialog */}
      <MediaUpload
        open={showMediaUpload}
        onOpenChange={setShowMediaUpload}
        onSelect={handleMediaSelect}
      />
    </div>
  )
}
