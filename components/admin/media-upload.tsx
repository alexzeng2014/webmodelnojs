"use client"

/**
 * Media Upload Component
 * Handles file uploads and media library browsing
 */

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Image as ImageIcon, Video, X } from "lucide-react"

interface MediaUploadProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (url: string) => void
}

interface MediaFile {
  id: number
  filename: string
  original_name: string
  file_path: string
  file_type: "image" | "video"
  file_size: number
  uploaded_at: string
}

export function MediaUpload({ open, onOpenChange, onSelect }: MediaUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const [activeTab, setActiveTab] = useState<"upload" | "library">("upload")

  useEffect(() => {
    if (open) {
      fetchMedia()
    }
  }, [open])

  const fetchMedia = async () => {
    try {
      const res = await fetch("/api/media")
      const data = await res.json()
      setMediaFiles(data.media)
    } catch (err) {
      console.error("Failed to fetch media:", err)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (res.ok) {
        // Clear input
        e.target.value = ""
        // Refresh media list
        fetchMedia()
        // Switch to library tab
        setActiveTab("library")
        // Auto-select the uploaded file
        onSelect(data.media.url)
      } else {
        alert(data.error || "上传失败")
      }
    } catch (err) {
      alert("上传失败，请稍后重试")
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()

    const file = e.dataTransfer.files[0]
    if (!file) return

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (res.ok) {
        fetchMedia()
        setActiveTab("library")
        onSelect(data.media.url)
      } else {
        alert(data.error || "上传失败")
      }
    } catch (err) {
      alert("上传失败，请稍后重试")
    } finally {
      setUploading(false)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  const images = mediaFiles.filter((m) => m.file_type === "image")
  const videos = mediaFiles.filter((m) => m.file_type === "video")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>选择媒体</DialogTitle>
          <DialogDescription>上传图片或从媒体库中选择</DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="flex-1 overflow-hidden flex flex-col">
          <TabsList>
            <TabsTrigger value="upload">上传文件</TabsTrigger>
            <TabsTrigger value="library">媒体库</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="flex-1 overflow-auto mt-4">
            <div
              className="border-2 border-dashed rounded-lg p-12 text-center hover:bg-accent/50 transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => document.getElementById("file-upload")?.click()}
            >
              <input
                id="file-upload"
                type="file"
                className="hidden"
                accept="image/*,video/*"
                onChange={handleFileUpload}
                disabled={uploading}
              />
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">
                {uploading ? "上传中..." : "点击或拖拽文件到此处上传"}
              </p>
              <p className="text-sm text-muted-foreground">
                支持 JPG, PNG, GIF, WebP, MP4, WebM 等格式
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                图片最大 10MB，视频最大 100MB
              </p>
            </div>
          </TabsContent>

          <TabsContent value="library" className="flex-1 overflow-auto mt-4">
            {mediaFiles.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                还没有上传任何媒体文件
              </div>
            ) : (
              <div className="space-y-6">
                {/* Images */}
                {images.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" />
                      图片 ({images.length})
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      {images.map((file) => (
                        <div
                          key={file.id}
                          className="group relative aspect-square rounded-lg overflow-hidden border cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                          onClick={() => onSelect(file.file_path)}
                        >
                          <img
                            src={file.file_path}
                            alt={file.original_name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm">点击选择</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Videos */}
                {videos.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Video className="h-4 w-4" />
                      视频 ({videos.length})
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {videos.map((file) => (
                        <div
                          key={file.id}
                          className="group relative aspect-video rounded-lg overflow-hidden border cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                          onClick={() => onSelect(file.file_path)}
                        >
                          <video
                            src={file.file_path}
                            className="w-full h-full object-cover"
                            muted
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm">点击选择</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
