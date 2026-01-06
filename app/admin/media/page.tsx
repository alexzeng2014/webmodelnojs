"use client"

/**
 * Admin Media Management Page
 * Browse and manage uploaded media files
 */

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MediaUpload } from "@/components/admin/media-upload"
import { ImageIcon, Video, Trash2, Search } from "lucide-react"
import type { Media } from "@/lib/db/types"

export default function MediaPage() {
  const [media, setMedia] = useState<Media[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "image" | "video">("all")
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    fetchMedia()
  }, [filter])

  const fetchMedia = async () => {
    try {
      const res = await fetch(`/api/media?type=${filter === "all" ? "" : filter}`)
      const data = await res.json()
      setMedia(data.media)
    } catch (err) {
      console.error("Failed to fetch media:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (file: Media) => {
    if (!confirm(`确定要删除 "${file.original_name}" 吗？`)) {
      return
    }

    try {
      const res = await fetch("/api/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: file.id }),
      })

      if (res.ok) {
        fetchMedia()
      } else {
        const data = await res.json()
        alert(data.error || "删除失败")
      }
    } catch (err) {
      alert("删除失败")
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  const filteredMedia = media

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
          <h1 className="text-3xl font-bold tracking-tight">媒体管理</h1>
          <p className="text-muted-foreground">管理上传的图片和视频</p>
        </div>
        <Button onClick={() => setShowUpload(true)}>
          <Search className="h-4 w-4 mr-2" />
          上传文件
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={filter} onValueChange={(v: any) => setFilter(v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部文件</SelectItem>
            <SelectItem value="image">图片</SelectItem>
            <SelectItem value="video">视频</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Media Grid */}
      {filteredMedia.length === 0 ? (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">还没有上传任何媒体文件</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMedia.map((file) => (
            <div
              key={file.id}
              className="group relative rounded-lg overflow-hidden border bg-card"
            >
              {/* Preview */}
              <div className="aspect-square bg-muted">
                {file.file_type === "image" ? (
                  <img
                    src={file.file_path}
                    alt={file.original_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={file.file_path}
                    className="w-full h-full object-cover"
                    muted
                  />
                )}
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                <p className="text-white text-sm text-center truncate w-full mb-2">
                  {file.original_name}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleDelete(file)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-white/70 text-xs mt-2">
                  {formatFileSize(file.file_size)}
                </p>
              </div>

              {/* Type Badge */}
              <div className="absolute top-2 left-2">
                <Badge
                  variant={file.file_type === "image" ? "default" : "secondary"}
                  className="gap-1"
                >
                  {file.file_type === "image" ? (
                    <ImageIcon className="h-3 w-3" />
                  ) : (
                    <Video className="h-3 w-3" />
                  )}
                  {file.file_type === "image" ? "图片" : "视频"}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Dialog */}
      <MediaUpload
        open={showUpload}
        onOpenChange={setShowUpload}
        onSelect={() => {}}
      />
    </div>
  )
}
