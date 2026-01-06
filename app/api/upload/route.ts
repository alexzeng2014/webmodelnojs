/**
 * File Upload API Route
 * POST /api/upload - Upload image or video file
 */

import { NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { requireAuth } from "@/lib/auth"
import { createMedia } from "@/lib/db/queries"

// Allowed file types
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"]
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/ogg"]

// Max file sizes (in bytes)
const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024 // 100MB

/**
 * Generate unique filename
 */
function generateFilename(originalName: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  const ext = path.extname(originalName)
  return `${timestamp}-${random}${ext}`
}

/**
 * Get file type from mime type
 */
function getFileType(mimeType: string): "image" | "video" | null {
  if (ALLOWED_IMAGE_TYPES.includes(mimeType)) return "image"
  if (ALLOWED_VIDEO_TYPES.includes(mimeType)) return "video"
  return null
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth()

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "没有选择文件" }, { status: 400 })
    }

    // Check file type
    const fileType = getFileType(file.type)
    if (!fileType) {
      return NextResponse.json({ error: "不支持的文件类型，仅支持图片 (jpg, png, gif, webp) 和视频 (mp4, webm, ogg)" }, { status: 400 })
    }

    // Check file size
    const maxSize = fileType === "image" ? MAX_IMAGE_SIZE : MAX_VIDEO_SIZE
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024)
      return NextResponse.json({ error: `文件过大，最大允许 ${maxSizeMB}MB` }, { status: 400 })
    }

    // Generate filename
    const filename = generateFilename(file.name)

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), "public", "uploads", fileType)
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Save file
    const filePath = path.join(uploadDir, filename)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Create media record
    const webPath = `/uploads/${fileType}/${filename}`
    const media = createMedia({
      filename,
      original_name: file.name,
      file_path: webPath,
      file_type: fileType,
      file_size: file.size,
    })

    return NextResponse.json({
      media: {
        id: media.id,
        url: webPath,
        type: fileType,
        size: file.size,
        originalName: file.name,
      },
    })
  } catch (error: any) {
    console.error("Upload error:", error)

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    return NextResponse.json({ error: "上传失败" }, { status: 500 })
  }
}
